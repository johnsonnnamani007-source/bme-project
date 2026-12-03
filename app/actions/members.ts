"use server";

import { redirect } from "next/navigation";
import { getSupabaseConfig } from "../../lib/supabase/config";
import { createSupabaseServerClient } from "../../lib/supabase/server";

const classNames = ["Aerobics", "Strength training", "Yoga", "BME Talks"];
const workoutActivities = ["Aerobics", "Strength training", "Yoga", "Running", "Walking", "Cycling", "Other"];

function getLagosDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((value) => value.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

async function getAuthenticatedSupabase() {
  if (!getSupabaseConfig()) redirect("/login?error=configuration");

  const supabase = await createSupabaseServerClient({ writable: true });
  const { data: { user }, error } = await supabase.auth.getUser();
  if (
    error?.name === "AuthSessionMissingError"
    || error?.code === "refresh_token_already_used"
    || error?.code === "refresh_token_not_found"
    || error?.code === "session_expired"
  ) {
    redirect("/login?error=session");
  }
  if (error) throw new Error(`Unable to verify your BME session: ${error.message}`);
  if (!user) redirect("/login");

  return { supabase, user };
}

export async function bookClass(formData: FormData) {
  const className = String(formData.get("className") ?? "");
  const classDate = String(formData.get("classDate") ?? "");
  const parsedDate = new Date(`${classDate}T00:00:00.000Z`);

  if (
    !classNames.includes(className)
    || !/^\d{4}-\d{2}-\d{2}$/.test(classDate)
    || Number.isNaN(parsedDate.getTime())
    || parsedDate.toISOString().slice(0, 10) !== classDate
    || classDate < getLagosDate()
  ) {
    redirect("/account?booking=invalid");
  }

  const { supabase, user } = await getAuthenticatedSupabase();
  const { error } = await supabase.from("class_bookings").insert({
    member_id: user.id,
    class_name: className,
    class_date: classDate,
  });

  if (error?.code === "23505") redirect("/account?booking=duplicate");
  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") redirect("/account?setup=required");
    throw new Error(`Unable to book this class: ${error.message}`);
  }

  redirect("/account?booking=success");
}

export async function addProgressEntry(formData: FormData) {
  const activity = String(formData.get("activity") ?? "");
  const entryDate = String(formData.get("entryDate") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const parsedDate = new Date(`${entryDate}T00:00:00.000Z`);

  if (
    !classNames.includes(activity)
    || !/^\d{4}-\d{2}-\d{2}$/.test(entryDate)
    || Number.isNaN(parsedDate.getTime())
    || parsedDate.toISOString().slice(0, 10) !== entryDate
    || entryDate > getLagosDate()
    || note.length > 500
  ) {
    redirect("/account?progress=invalid");
  }

  const { supabase, user } = await getAuthenticatedSupabase();
  const { error } = await supabase.from("progress_entries").insert({
    member_id: user.id,
    activity,
    entry_date: entryDate,
    note: note || null,
  });

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") redirect("/account?setup=required");
    throw new Error(`Unable to save this progress entry: ${error.message}`);
  }

  redirect("/account?progress=success");
}

export async function saveWorkoutSession(formData: FormData) {
  const activity = String(formData.get("activity") ?? "");
  const durationValue = String(formData.get("durationSeconds") ?? "");
  const stepsValue = String(formData.get("steps") ?? "");
  const distanceValue = String(formData.get("distanceMeters") ?? "");
  const heartRateValue = String(formData.get("averageHeartRate") ?? "");
  const routeValue = String(formData.get("routePoints") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  const durationSeconds = Number(durationValue);
  const steps = stepsValue ? Number(stepsValue) : null;
  const distanceMeters = distanceValue ? Number(distanceValue) : null;
  const averageHeartRate = heartRateValue ? Number(heartRateValue) : null;
  let routePoints: Array<{ latitude: number; longitude: number }> | null = null;

  if (routeValue) {
    if (routeValue.length > 500000) redirect("/account?workout=invalid");
    try {
      const parsed: unknown = JSON.parse(routeValue);
      if (
        !Array.isArray(parsed)
        || parsed.length > 5000
        || !parsed.every((point) =>
          typeof point === "object"
          && point !== null
          && "latitude" in point
          && "longitude" in point
          && typeof point.latitude === "number"
          && Number.isFinite(point.latitude)
          && point.latitude >= -90
          && point.latitude <= 90
          && typeof point.longitude === "number"
          && Number.isFinite(point.longitude)
          && point.longitude >= -180
          && point.longitude <= 180,
        )
      ) {
        redirect("/account?workout=invalid");
      }
      routePoints = parsed;
    } catch (error) {
      if (error instanceof SyntaxError) redirect("/account?workout=invalid");
      throw error;
    }
  }

  if (
    !workoutActivities.includes(activity)
    || !Number.isInteger(durationSeconds)
    || durationSeconds < 10
    || durationSeconds > 86400
    || (steps !== null && (!Number.isInteger(steps) || steps < 0 || steps > 200000))
    || (distanceMeters !== null && (!Number.isFinite(distanceMeters) || distanceMeters < 0 || distanceMeters > 500000))
    || (averageHeartRate !== null && (!Number.isInteger(averageHeartRate) || averageHeartRate < 30 || averageHeartRate > 250))
    || notes.length > 500
  ) {
    redirect("/account?workout=invalid");
  }

  const { supabase, user } = await getAuthenticatedSupabase();
  const { error } = await supabase.from("workout_sessions").insert({
    member_id: user.id,
    activity,
    duration_seconds: durationSeconds,
    steps,
    distance_meters: distanceMeters,
    average_heart_rate: averageHeartRate,
    route_points: routePoints,
    notes: notes || null,
  });

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") redirect("/account?workout=setup");
    throw new Error(`Unable to save this workout: ${error.message}`);
  }

  redirect("/account?workout=saved");
}

export async function cancelClassBooking(formData: FormData) {
  const bookingId = String(formData.get("bookingId") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bookingId)) {
    redirect("/account?booking=invalid");
  }

  const { supabase } = await getAuthenticatedSupabase();
  const { data, error } = await supabase
    .from("class_bookings")
    .delete()
    .eq("id", bookingId)
    .select("id");

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") redirect("/account?setup=required");
    throw new Error(`Unable to cancel this class booking: ${error.message}`);
  }
  if (!data?.length) redirect("/account?booking=notfound");

  redirect("/account?booking=cancelled");
}

export async function updateMemberProfile(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const ageValue = String(formData.get("age") ?? "").trim();
  const sex = String(formData.get("sex") ?? "");
  const weightValue = String(formData.get("weightKg") ?? "").trim();
  const heightInchesValue = String(formData.get("heightInches") ?? "").trim();
  const goal = String(formData.get("goal") ?? "");
  const experience = String(formData.get("experience") ?? "");
  const trainingDaysValue = String(formData.get("trainingDays") ?? "").trim();
  const limitations = String(formData.get("limitations") ?? "").trim();

  const age = ageValue ? Number(ageValue) : null;
  const weightKg = weightValue ? Number(weightValue) : null;
  const heightInches = heightInchesValue ? Number(heightInchesValue) : null;
  const heightCm = heightInches === null
    ? null
    : Math.round(heightInches * 2.54 * 10) / 10;
  const trainingDays = trainingDaysValue ? Number(trainingDaysValue) : null;
  const validSexes = ["", "Female", "Male", "Intersex", "Prefer not to say"];
  const validGoals = [
    "",
    "General fitness",
    "Build strength",
    "Improve endurance",
    "Improve flexibility and mobility",
    "Weight management",
    "Manage stress",
    "Other / discuss with a coach",
  ];
  const validExperience = ["", "Beginner", "Intermediate", "Advanced"];

  if (
    !fullName
    || fullName.length > 80
    || (phone !== "" && (!/^[+()0-9 .-]{7,25}$/.test(phone) || !/\d/.test(phone)))
    || (age !== null && (!Number.isInteger(age) || age < 13 || age > 120))
    || !validSexes.includes(sex)
    || (weightKg !== null && (!Number.isFinite(weightKg) || weightKg < 20 || weightKg > 400))
    || (heightInches !== null && (!Number.isFinite(heightInches) || heightInches < 31.5 || heightInches > 98.4))
    || !validGoals.includes(goal)
    || !validExperience.includes(experience)
    || (trainingDays !== null && (!Number.isInteger(trainingDays) || trainingDays < 1 || trainingDays > 7))
    || limitations.length > 500
  ) {
    redirect("/account?profile=invalid");
  }

  const { supabase, user } = await getAuthenticatedSupabase();
  const { error } = await supabase.auth.updateUser({
    data: { ...user.user_metadata, full_name: fullName },
  });
  if (error) throw new Error(`Unable to update your profile: ${error.message}`);

  const { error: profileError } = await supabase.from("member_profiles").upsert({
    member_id: user.id,
    full_name: fullName,
    phone: phone || null,
    age,
    sex: sex || null,
    weight_kg: weightKg,
    height_cm: heightCm,
    goal: goal || null,
    experience: experience || null,
    training_days: trainingDays,
    limitations: limitations || null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "member_id" });
  if (profileError) {
    if (profileError.code === "42P01" || profileError.code === "PGRST205") {
      redirect("/account?profile=setup");
    }
    throw new Error(`Unable to save your training profile: ${profileError.message}`);
  }

  redirect("/account?profile=success");
}
