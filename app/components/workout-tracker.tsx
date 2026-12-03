"use client";

import { useEffect, useRef, useState } from "react";
import { saveWorkoutSession } from "../actions/members";

type RoutePoint = {
  latitude: number;
  longitude: number;
};

type MotionLike = Event & {
  accelerationIncludingGravity: {
    x: number | null;
    y: number | null;
    z: number | null;
  } | null;
};

type HeartRateCharacteristic = EventTarget & {
  value: DataView | null;
  startNotifications: () => Promise<HeartRateCharacteristic>;
};

type BluetoothDevice = {
  gatt?: {
    connect: () => Promise<{
      getPrimaryService: (service: string) => Promise<{
        getCharacteristic: (characteristic: string) => Promise<HeartRateCharacteristic>;
      }>;
    }>;
    disconnect: () => void;
  };
};

type BrowserWithBluetooth = Navigator & {
  bluetooth?: {
    requestDevice: (options: { filters: Array<{ services: string[] }> }) => Promise<BluetoothDevice>;
  };
};

function haversineMeters(first: RoutePoint, second: RoutePoint) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDelta = radians(second.latitude - first.latitude);
  const longitudeDelta = radians(second.longitude - first.longitude);
  const a = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(first.latitude))
    * Math.cos(radians(second.latitude))
    * Math.sin(longitudeDelta / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return [hours, minutes, remainingSeconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export default function WorkoutTracker() {
  const [activity, setActivity] = useState("Strength training");
  const [isActive, setIsActive] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [routePoints, setRoutePoints] = useState<RoutePoint[]>([]);
  const [saveRoute, setSaveRoute] = useState(false);
  const [heartRateTotal, setHeartRateTotal] = useState(0);
  const [heartRateCount, setHeartRateCount] = useState(0);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [stepsEnabled, setStepsEnabled] = useState(false);
  const [gpsEnabled, setGpsEnabled] = useState(false);
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const previousPosition = useRef<{ point: RoutePoint; timestamp: number } | null>(null);
  const lastStepAt = useRef(0);
  const heartRateDevice = useRef<BluetoothDevice | null>(null);
  const heartRateCharacteristic = useRef<HeartRateCharacteristic | null>(null);

  useEffect(() => {
    if (!isActive || startedAt === null) return;
    const updateDuration = () => setDurationSeconds(Math.floor((Date.now() - startedAt) / 1000));
    updateDuration();
    const intervalId = window.setInterval(updateDuration, 1000);
    return () => window.clearInterval(intervalId);
  }, [isActive, startedAt]);

  useEffect(() => {
    if (!isActive || !gpsEnabled) return;
    if (!navigator.geolocation) {
      setErrorMessage("Location tracking is not available in this browser.");
      setGpsEnabled(false);
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        if (position.coords.accuracy > 50) return;
        const point = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        const previous = previousPosition.current;
        if (previous) {
          const segment = haversineMeters(previous.point, point);
          const elapsed = (position.timestamp - previous.timestamp) / 1000;
          if (segment < 2 || elapsed <= 0 || segment / elapsed > 12) return;
          setDistanceMeters((current) => current + segment);
        }
        previousPosition.current = { point, timestamp: position.timestamp };
        setRoutePoints((current) => current.length >= 5000 ? current : [...current, point]);
      },
      (error) => {
        setErrorMessage(error.code === error.PERMISSION_DENIED
          ? "Location permission was denied. Allow location access in your browser settings to track distance."
          : "Location could not be read. Check your device settings and try again.");
        setGpsEnabled(false);
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      previousPosition.current = null;
    };
  }, [gpsEnabled, isActive]);

  useEffect(() => {
    if (!isActive || !stepsEnabled) return;

    const handleMotion = (event: Event) => {
      const motion = event as MotionLike;
      const acceleration = motion.accelerationIncludingGravity;
      if (!acceleration || acceleration.x === null || acceleration.y === null || acceleration.z === null) return;
      const magnitude = Math.sqrt(acceleration.x ** 2 + acceleration.y ** 2 + acceleration.z ** 2);
      const now = Date.now();
      if (magnitude > 12.5 && now - lastStepAt.current > 300) {
        lastStepAt.current = now;
        setSteps((current) => Math.min(current + 1, 200000));
      }
    };

    window.addEventListener("devicemotion", handleMotion);
    return () => window.removeEventListener("devicemotion", handleMotion);
  }, [isActive, stepsEnabled]);

  useEffect(() => () => {
    const device = heartRateDevice.current;
    if (device?.gatt) {
      heartRateCharacteristic.current?.removeEventListener("characteristicvaluechanged", handleHeartRate);
      device.gatt.disconnect();
    }
  }, []);

  function handleHeartRate(event: Event) {
    const characteristic = event.target as HeartRateCharacteristic | null;
    const value = characteristic?.value;
    if (!value || value.byteLength < 2) return;
    const flags = value.getUint8(0);
    if ((flags & 1) !== 0 && value.byteLength < 3) return;
    const reading = flags & 1 ? value.getUint16(1, true) : value.getUint8(1);
    if (reading < 30 || reading > 250) return;
    setHeartRate(reading);
    setHeartRateTotal((total) => total + reading);
    setHeartRateCount((count) => count + 1);
  }

  async function enableSteps() {
    setErrorMessage("");
    const motionEvent = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<string>;
    } | undefined;
    try {
      if (typeof motionEvent?.requestPermission === "function") {
        const permission = await motionEvent.requestPermission();
        if (permission !== "granted") {
          setErrorMessage("Motion permission was not granted.");
          return;
        }
      }
      setStepsEnabled(true);
    } catch {
      setErrorMessage("Motion access could not be enabled. Check your browser permissions and try again.");
    }
  }

  async function connectHeartRate() {
    setErrorMessage("");
    const bluetooth = (navigator as BrowserWithBluetooth).bluetooth;
    if (!bluetooth) {
      setErrorMessage("Bluetooth heart-rate connections are not supported in this browser. Try a supported Android browser over HTTPS.");
      return;
    }
    try {
      const device = await bluetooth.requestDevice({ filters: [{ services: ["heart_rate"] }] });
      if (!device.gatt) {
        setErrorMessage("This heart-rate device does not support a browser connection.");
        return;
      }
      const service = await (await device.gatt.connect()).getPrimaryService("heart_rate");
      const characteristic = await service.getCharacteristic("heart_rate_measurement");
      await characteristic.startNotifications();
      characteristic.addEventListener("characteristicvaluechanged", handleHeartRate);
      heartRateDevice.current = device;
      heartRateCharacteristic.current = characteristic;
    } catch (error) {
      if (error instanceof Error && error.name === "NotFoundError") return;
      setErrorMessage("Could not connect to the heart-rate device. Keep it nearby and try again.");
    }
  }

  function startWorkout() {
    setErrorMessage("");
    setDurationSeconds(0);
    setSteps(0);
    setDistanceMeters(0);
    setRoutePoints([]);
    setHeartRate(null);
    setHeartRateTotal(0);
    setHeartRateCount(0);
    setNotes("");
    setSaveRoute(false);
    setStartedAt(Date.now());
    setIsActive(true);
  }

  function stopWorkout() {
    if (startedAt !== null) setDurationSeconds(Math.floor((Date.now() - startedAt) / 1000));
    setIsActive(false);
    setStepsEnabled(false);
    setGpsEnabled(false);
    const device = heartRateDevice.current;
    if (device?.gatt) {
      heartRateCharacteristic.current?.removeEventListener("characteristicvaluechanged", handleHeartRate);
      device.gatt.disconnect();
    }
    heartRateDevice.current = null;
    heartRateCharacteristic.current = null;
  }

  const averageHeartRate = heartRateCount > 0 ? Math.round(heartRateTotal / heartRateCount) : "";
  const routeSvg = routePoints.length > 1
    ? (() => {
      const latitudes = routePoints.map((point) => point.latitude);
      const longitudes = routePoints.map((point) => point.longitude);
      const minLat = Math.min(...latitudes);
      const maxLat = Math.max(...latitudes);
      const minLon = Math.min(...longitudes);
      const maxLon = Math.max(...longitudes);
      return routePoints.map((point, index) => {
        const x = 8 + ((point.longitude - minLon) / (maxLon - minLon || 1)) * 84;
        const y = 92 - ((point.latitude - minLat) / (maxLat - minLat || 1)) * 84;
        return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(" ");
    })()
    : "";

  return (
    <section className="account-panel account-list-panel workout-panel" id="workouts">
      <p className="eyebrow"><span /> Workout tracker</p>
      <h2>{isActive ? "Workout in progress" : "Track a workout"}</h2>
      <p className="member-form-note">Start tracking when you’re ready. Sensors run only during an active workout; stop to end location and motion tracking. Step counts are estimates, not health-device readings.</p>
      <p className="member-form-note">For this first web-app release, keep BME open while tracking. Your browser may pause sensors when the phone is locked or the app is in the background.</p>

      <label className="workout-activity-label" htmlFor="workoutActivity">Activity</label>
      <select id="workoutActivity" value={activity} onChange={(event) => setActivity(event.target.value)} disabled={isActive}>
        <option>Aerobics</option>
        <option>Strength training</option>
        <option>Yoga</option>
        <option>Running</option>
        <option>Walking</option>
        <option>Cycling</option>
        <option>Other</option>
      </select>

      <div className="workout-metrics" aria-live="polite">
        <div><strong>{formatDuration(durationSeconds)}</strong><span>Duration</span></div>
        <div><strong>{steps.toLocaleString()}</strong><span>Estimated steps</span></div>
        <div><strong>{(distanceMeters / 1000).toFixed(2)} km</strong><span>GPS distance</span></div>
        <div><strong>{heartRate ?? "--"} bpm</strong><span>Heart rate</span></div>
      </div>

      {routeSvg && (
        <div className="workout-route">
          <svg viewBox="0 0 100 100" role="img" aria-label="Your current GPS route">
            <path d={routeSvg} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Route preview stays on this device unless you choose to save it with your workout.</span>
        </div>
      )}

      {isActive && (
        <div className="workout-sensor-controls">
          <button className="button button-ghost" type="button" onClick={enableSteps} disabled={stepsEnabled}>
            {stepsEnabled ? "Step estimate on" : "Enable step estimate"}
          </button>
          <label className="workout-toggle">
            <input type="checkbox" checked={gpsEnabled} onChange={(event) => setGpsEnabled(event.target.checked)} />
            Track GPS distance and route while working out
          </label>
          <label className="workout-toggle">
            <input type="checkbox" checked={saveRoute} onChange={(event) => setSaveRoute(event.target.checked)} />
            Save my route privately with this workout
          </label>
          <button className="button button-ghost" type="button" onClick={connectHeartRate} disabled={heartRateDevice.current !== null}>
            Connect heart-rate monitor
          </button>
        </div>
      )}

      {errorMessage && <p className="account-notice account-notice-error" role="alert">{errorMessage}</p>}

      {!isActive && startedAt === null && (
        <button className="button button-primary workout-start" type="button" onClick={startWorkout}>Start workout</button>
      )}

      {!isActive && startedAt !== null && durationSeconds < 10 && (
        <div className="workout-short-session">
          <p className="member-form-note">A workout needs to run for at least 10 seconds before it can be saved.</p>
          <button className="text-button" type="button" onClick={() => { setStartedAt(null); setDurationSeconds(0); }}>
            Discard short workout
          </button>
        </div>
      )}

      {isActive && (
        <button className="button button-primary workout-start" type="button" onClick={stopWorkout}>Stop workout</button>
      )}

      {!isActive && startedAt !== null && durationSeconds >= 10 && (
        <form action={saveWorkoutSession} className="member-form workout-save-form">
          <input type="hidden" name="activity" value={activity} />
          <input type="hidden" name="durationSeconds" value={durationSeconds} />
          <input type="hidden" name="steps" value={stepsEnabled || steps > 0 ? steps : ""} />
          <input type="hidden" name="distanceMeters" value={gpsEnabled || distanceMeters > 0 ? distanceMeters.toFixed(2) : ""} />
          <input type="hidden" name="averageHeartRate" value={heartRateCount ? averageHeartRate : ""} />
          <input type="hidden" name="routePoints" value={saveRoute ? JSON.stringify(routePoints) : ""} />
          <label htmlFor="workoutNotes">Workout notes (optional)</label>
          <textarea id="workoutNotes" name="notes" maxLength={500} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
          <p className="member-form-note">GPS route points are saved only if you opted in. Workout data is private to your account.</p>
          <button className="button button-primary" type="submit">Save workout</button>
          <button className="text-button" type="button" onClick={() => { setStartedAt(null); setDurationSeconds(0); setSteps(0); setDistanceMeters(0); setRoutePoints([]); setHeartRate(null); }}>
            Discard workout
          </button>
        </form>
      )}

      <div className="workout-music">
        <div><strong>Music for your session</strong><span>Open YouTube Music to play your music; playback is handled by YouTube Music.</span></div>
        <a className="button button-ghost" href="https://music.youtube.com/" target="_blank" rel="noreferrer">Open YouTube Music ↗</a>
      </div>
    </section>
  );
}
