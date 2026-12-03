"use client";

import { useEffect, useRef, useState } from "react";

const memberCheckInPath = "/admin/members/check-in";
const tokenPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getMembershipToken(value: string) {
  if (tokenPattern.test(value)) return value;

  try {
    const url = new URL(value);
    const token = url.pathname === memberCheckInPath ? url.searchParams.get("token") : null;
    return token && tokenPattern.test(token) ? token : null;
  } catch {
    return null;
  }
}

function getErrorName(error: unknown) {
  return error instanceof Error ? error.name : "";
}

function getCameraError(error: unknown) {
  const name = getErrorName(error);
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Camera access was blocked. Allow camera access and use HTTPS (or localhost for testing).";
  }
  if (name === "NotFoundError") {
    return "No camera was found on this device.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "The camera is busy or unavailable. Close other apps using it, then try again.";
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    return "Camera scanning is not supported in this browser. Try a current browser over HTTPS.";
  }
  return "The camera could not be started. Check browser permissions and try another camera if available.";
}

async function openCamera() {
  const attempts: MediaStreamConstraints[] = [
    { audio: false, video: { facingMode: { ideal: "environment" } } },
    { audio: false, video: true },
  ];
  let lastError: unknown;

  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
      lastError = error;
      const name = getErrorName(error);
      if (name === "NotAllowedError" || name === "SecurityError") throw error;
    }
  }

  throw lastError ?? new Error("No camera stream was returned.");
}

export default function MemberQrScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const scanRunRef = useRef(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function stopScanner() {
    scanRunRef.current += 1;
    controlsRef.current?.stop();
    controlsRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
  }

  useEffect(() => () => {
    scanRunRef.current += 1;
    controlsRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  async function startScanner() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera scanning is not supported in this browser. Try a current browser over HTTPS.");
      return;
    }

    const video = videoRef.current;
    if (!video) {
      setError("The camera preview could not be initialized. Close the scanner and try again.");
      return;
    }

    const run = scanRunRef.current + 1;
    scanRunRef.current = run;
    setError(null);
    setIsOpen(true);
    setIsStarting(true);

    try {
      const stream = await openCamera();
      if (scanRunRef.current !== run) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();

      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const reader = new BrowserQRCodeReader(undefined, { delayBetweenScanAttempts: 250 });
      let handledResult = false;
      const controls = await reader.decodeFromVideoElement(video, (result) => {
        if (!result || handledResult) return;
        handledResult = true;

        const token = getMembershipToken(result.getText());
        if (!token) {
          stopScanner();
          setError("That QR code is not a BME membership pass. Try scanning the member’s pass again.");
          setIsOpen(false);
          setIsStarting(false);
          return;
        }

        stopScanner();
        window.location.assign(`${memberCheckInPath}?token=${encodeURIComponent(token)}`);
      });

      if (scanRunRef.current !== run) {
        controls.stop();
        return;
      }
      controlsRef.current = controls;
      setIsStarting(false);
    } catch (cameraError) {
      if (scanRunRef.current !== run) return;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      video.srcObject = null;
      setError(getCameraError(cameraError));
      setIsOpen(false);
      setIsStarting(false);
    }
  }

  function closeScanner() {
    stopScanner();
    setIsOpen(false);
    setIsStarting(false);
  }

  return (
    <div className="auth-scan-area">
      <div className="auth-scan-divider"><span>OR</span></div>
      <button className="auth-scan-button" type="button" onClick={() => {
        setError(null);
        void startScanner();
      }}>
        <span className="auth-scan-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 9h10v6H7zM10 12h.01M14 12h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="auth-scan-copy">
          <strong>Staff check-in</strong>
          <small>Scan a member’s QR pass</small>
        </span>
        <span className="auth-scan-arrow" aria-hidden="true">→</span>
      </button>

      {error && <p className="auth-error" role="alert">{error}</p>}

      <div className="auth-scan-panel" hidden={!isOpen}>
        <div className="auth-scan-panel-heading">
          <div>
            <strong>Scan member pass</strong>
            <p>Center the BME QR code in the camera view.</p>
          </div>
          <button type="button" className="auth-scan-close" onClick={closeScanner} aria-label="Close camera scanner">×</button>
        </div>
        <video ref={videoRef} className="auth-scan-video" muted playsInline aria-label="Camera preview for scanning a BME membership QR code" />
        {isStarting && <p className="auth-scan-status" role="status">Opening camera…</p>}
        <p className="auth-scan-security">Scanning opens the staff check-in page. Staff sign-in is still required.</p>
      </div>
    </div>
  );
}
