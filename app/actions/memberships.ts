"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MEMBER_WORKOUT_TYPES } from "../../lib/member-activity";
import { requireShopAdmin } from "../../lib/supabase/admin";

const memberIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const tokenPattern = memberIdPattern;
const paymentMethods = ["Cash", "Bank transfer"];
const membershipStatuses = ["active", "paused", "inactive"];

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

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

export async function updateMemberMembership(formData: FormData) {
  const memberId = String(formData.get("memberId") ?? "");
  const planName = String(formData.get("planName") ?? "").trim();
  const status = String(formData.get("status") ?? "");
  const expiresAt = String(formData.get("expiresAt") ?? "");

  if (
    !memberIdPattern.test(memberId)
    || planName.length > 80
    || !membershipStatuses.includes(status)
    || (expiresAt !== "" && !isValidDate(expiresAt))
  ) {
    redirect("/admin/members?error=membership");
  }

  const { supabase } = await requireShopAdmin({ writable: true });
  const { data, error } = await supabase
    .from("member_memberships")
    .update({
      plan_name: planName,
      status,
      expires_at: expiresAt || null,
      updated_at: new Date().toISOString(),
    })
    .eq("member_id", memberId)
    .select("member_id")
    .maybeSingle();

  if (error || !data) {
    console.error("Member membership update failed", {
      code: error?.code,
      message: error?.message,
    });
    redirect("/admin/members?error=membership");
  }

  revalidatePath("/account");
  revalidatePath("/admin/members");
  redirect("/admin/members?saved=membership");
}

export async function recordMemberPayment(formData: FormData) {
  const memberId = String(formData.get("memberId") ?? "");
  const planName = String(formData.get("planName") ?? "").trim();
  const amountValue = String(formData.get("amountNgn") ?? "");
  const paymentMethod = String(formData.get("paymentMethod") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const amountNgn = Number(amountValue);

  if (
    !memberIdPattern.test(memberId)
    || !planName
    || planName.length > 80
    || !Number.isSafeInteger(amountNgn)
    || amountNgn < 1
    || amountNgn > 2147483647
    || !paymentMethods.includes(paymentMethod)
    || note.length > 300
  ) {
    redirect("/admin/members?error=payment");
  }

  const { supabase, user } = await requireShopAdmin({ writable: true });
  const { error } = await supabase.from("member_payments").insert({
    member_id: memberId,
    plan_name: planName,
    amount_ngn: amountNgn,
    payment_method: paymentMethod,
    recorded_by: user.id,
    note: note || null,
  });

  if (error) {
    console.error("Member payment record failed", { code: error.code, message: error.message });
    redirect("/admin/members?error=payment");
  }

  revalidatePath("/admin/members");
  revalidatePath("/account");
  redirect("/admin/members?saved=payment");
}

export async function recordMemberAttendance(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const workoutType = String(formData.get("workoutType") ?? "");
  if (!tokenPattern.test(token)) redirect("/admin/members/check-in?checkin=invalid");
  if (!MEMBER_WORKOUT_TYPES.some((activity) => activity === workoutType)) {
    redirect(`/admin/members/check-in?token=${encodeURIComponent(token)}&checkin=invalid`);
  }

  const { supabase, user } = await requireShopAdmin({
    writable: true,
    nextPath: `/admin/members/check-in?token=${encodeURIComponent(token)}`,
  });
  const { data: membership, error: membershipError } = await supabase
    .from("member_memberships")
    .select("member_id, status, expires_at")
    .eq("qr_token", token)
    .maybeSingle();

  if (membershipError) {
    throw new Error(`Unable to verify this membership pass: ${membershipError.message}`);
  }
  if (!membership) redirect("/admin/members/check-in?checkin=notfound");
  if (membership.status !== "active") {
    redirect(`/admin/members/check-in?token=${encodeURIComponent(token)}&checkin=inactive`);
  }
  if (membership.expires_at && membership.expires_at < getLagosDate()) {
    redirect(`/admin/members/check-in?token=${encodeURIComponent(token)}&checkin=expired`);
  }

  const { error } = await supabase.from("member_attendance").insert({
    member_id: membership.member_id,
    workout_type: workoutType,
    recorded_by: user.id,
  });
  if (error?.code === "42703" || error?.code === "PGRST204") {
    redirect(`/admin/members/check-in?token=${encodeURIComponent(token)}&checkin=setup`);
  }
  if (error) throw new Error(`Unable to record member attendance: ${error.message}`);

  revalidatePath("/admin/members");
  revalidatePath("/account");
  redirect(`/admin/members/check-in?token=${encodeURIComponent(token)}&checkin=success&workout=${encodeURIComponent(workoutType)}`);
}
