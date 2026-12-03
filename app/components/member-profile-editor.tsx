"use client";

import { useState } from "react";
import { updateMemberProfile } from "../actions/members";

type MemberProfile = {
  full_name: string;
  phone: string | null;
  age: number | null;
  sex: string | null;
  weight_kg: number | null;
  height_cm: number | null;
  goal: string | null;
  experience: string | null;
  training_days: number | null;
  limitations: string | null;
} | null;

type MemberProfileEditorProps = {
  memberName: string;
  profile: MemberProfile;
};

function calculateBmi(weight: number | string | null, heightInches: number | string | null) {
  const parsedWeight = Number(weight);
  const parsedHeight = Number(heightInches);
  if (
    !Number.isFinite(parsedWeight)
    || parsedWeight < 20
    || parsedWeight > 400
    || !Number.isFinite(parsedHeight)
    || parsedHeight < 31.5
    || parsedHeight > 98.4
  ) {
    return null;
  }
  const heightMeters = parsedHeight * 0.0254;
  return parsedWeight / (heightMeters * heightMeters);
}

function formatValue(value: string | number | null | undefined, suffix = "") {
  return value === null || value === undefined || value === "" ? "Not provided" : `${value}${suffix}`;
}

function getBmiSummary(weight: number | null, heightCm: number | null) {
  if (weight === null || heightCm === null) return "Not calculated";
  const bmi = calculateBmi(weight, heightCm / 2.54);
  return bmi === null ? "Not calculated" : bmi.toFixed(1);
}

export default function MemberProfileEditor({ memberName, profile }: MemberProfileEditorProps) {
  const [weightKg, setWeightKg] = useState(profile?.weight_kg?.toString() ?? "");
  const [heightInches, setHeightInches] = useState(
    profile?.height_cm === null || profile?.height_cm === undefined
      ? ""
      : (profile.height_cm / 2.54).toFixed(1),
  );
  const bmi = calculateBmi(weightKg, heightInches);

  return (
    <section className="account-panel account-profile-panel" id="profile">
      <p className="eyebrow"><span /> Member profile</p>
      <h2>Your training profile</h2>
      <p className="member-form-note">Keep the details that help BME personalize your training. Your profile is private to you and authorized BME administrators.</p>

      <section className="profile-summary" aria-labelledby="profile-summary-title">
        <div className="profile-summary-heading">
          <div>
            <p className="eyebrow"><span /> Saved details</p>
            <h3 id="profile-summary-title">Your profile overview</h3>
          </div>
          <span className="profile-summary-private">Private to you and authorized BME administrators</span>
        </div>
        <dl className="profile-summary-grid">
          <div><dt>Full name</dt><dd>{profile?.full_name || memberName}</dd></div>
          <div><dt>Phone</dt><dd>{formatValue(profile?.phone)}</dd></div>
          <div><dt>Age</dt><dd>{formatValue(profile?.age, profile?.age ? " years" : "")}</dd></div>
          <div><dt>Sex</dt><dd>{formatValue(profile?.sex)}</dd></div>
          <div><dt>Weight</dt><dd>{formatValue(profile?.weight_kg, profile?.weight_kg ? " kg" : "")}</dd></div>
          <div><dt>Height</dt><dd>{formatValue(profile?.height_cm === null || profile?.height_cm === undefined ? null : (profile.height_cm / 2.54).toFixed(1), profile?.height_cm ? " in" : "")}</dd></div>
          <div><dt>Saved BMI</dt><dd>{getBmiSummary(profile?.weight_kg ?? null, profile?.height_cm ?? null)}</dd></div>
          <div><dt>Main goal</dt><dd>{formatValue(profile?.goal)}</dd></div>
          <div><dt>Experience</dt><dd>{formatValue(profile?.experience)}</dd></div>
          <div><dt>Training days/week</dt><dd>{formatValue(profile?.training_days)}</dd></div>
          <div className="profile-summary-wide"><dt>Notes for your coach</dt><dd>{formatValue(profile?.limitations)}</dd></div>
        </dl>
        <p className="profile-summary-disclaimer">BMI is a general estimate based on height and weight. It does not account for body composition and is not medical advice.</p>
      </section>

      <form action={updateMemberProfile} className="member-form profile-form">
        <fieldset className="profile-group">
          <legend>Personal details</legend>
          <div className="profile-field-grid">
            <div className="profile-field">
              <label htmlFor="fullName">Full name</label>
              <input id="fullName" name="fullName" defaultValue={profile?.full_name || memberName} maxLength={80} required />
            </div>
            <div className="profile-field">
              <label htmlFor="phone">Phone number</label>
              <input id="phone" name="phone" type="tel" maxLength={25} defaultValue={profile?.phone ?? ""} />
            </div>
            <div className="profile-field">
              <label htmlFor="age">Age</label>
              <input id="age" name="age" type="number" min={13} max={120} step={1} defaultValue={profile?.age ?? ""} />
            </div>
            <div className="profile-field">
              <label htmlFor="sex">Sex</label>
              <select id="sex" name="sex" defaultValue={profile?.sex ?? ""}>
                <option value="">Prefer not to say</option>
                <option>Female</option>
                <option>Male</option>
                <option>Intersex</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset className="profile-group">
          <legend>Measurements</legend>
          <div className="profile-field-grid profile-field-grid-two">
            <div className="profile-field">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input id="weightKg" name="weightKg" type="number" min={20} max={400} step="0.1" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} />
            </div>
            <div className="profile-field">
              <label htmlFor="heightInches">Height (inches)</label>
              <input id="heightInches" name="heightInches" type="number" min={31.5} max={98.4} step="0.1" value={heightInches} onChange={(event) => setHeightInches(event.target.value)} />
            </div>
          </div>
          <div className="bmi-preview" aria-live="polite">
            <span>BMI preview</span>
            <strong>{bmi === null ? "Enter valid weight and height" : bmi.toFixed(1)}</strong>
            <small>Updates as you edit your measurements. BMI is an estimate, not a medical assessment.</small>
          </div>
        </fieldset>

        <fieldset className="profile-group">
          <legend>Training preferences</legend>
          <div className="profile-field-grid">
            <div className="profile-field">
              <label htmlFor="goal">Main goal</label>
              <select id="goal" name="goal" defaultValue={profile?.goal ?? ""}>
                <option value="">Choose if you wish</option>
                <option>General fitness</option>
                <option>Build strength</option>
                <option>Improve endurance</option>
                <option>Improve flexibility and mobility</option>
                <option>Weight management</option>
                <option>Manage stress</option>
                <option>Other / discuss with a coach</option>
              </select>
            </div>
            <div className="profile-field">
              <label htmlFor="experience">Experience level</label>
              <select id="experience" name="experience" defaultValue={profile?.experience ?? ""}>
                <option value="">Choose if you wish</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div className="profile-field">
              <label htmlFor="trainingDays">Training days per week</label>
              <input id="trainingDays" name="trainingDays" type="number" min={1} max={7} step={1} defaultValue={profile?.training_days ?? ""} />
            </div>
          </div>
        </fieldset>

        <fieldset className="profile-group">
          <legend>Notes for your coach</legend>
          <div className="profile-field profile-field-full">
            <label htmlFor="limitations">Movement limitations or injuries to discuss</label>
            <textarea id="limitations" name="limitations" maxLength={500} rows={3} defaultValue={profile?.limitations ?? ""} />
          </div>
          <p className="member-form-note">Share only what is relevant to exercise planning. This is not a medical record or medical advice.</p>
        </fieldset>
        <button className="button button-primary" type="submit">Save profile</button>
      </form>
    </section>
  );
}
