import React, { useState } from "react";
import PasswordField from "../components/PasswordField";
import { LoadingState } from "../components/UXStates";
import { useAuth } from "../context/AuthContext";
import { SPENDING_LEVELS, TRAVEL_STYLES } from "../lib/tripDraft.js";

export default function SettingsPage() {
  const { profile, preferences, loadingUserData } = useAuth();

  // The forms copy these values once, so wait until they're loaded
  if (loadingUserData && !profile) return <LoadingState title="Loading your settings…" />;
  return (
    <div className="settings-page">
      <h1>Settings</h1>
      <DetailsForm key={`details-${profile?.id}`} />
      <PreferencesForm key={`preferences-${preferences?.user_id}`} />
      <PasswordForm />
    </div>
  );
}

/** Saves a section and tracks what to tell the traveler about it. */
function useSave(save) {
  const [message, setMessage] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    const { error } = await save();
    setMessage(error ? { isError: true, text: `That wasn't saved. ${error}` } : { text: "Saved." });
    setIsSaving(false);
  };
  return { message, isSaving, handleSubmit };
}

function SettingsSection({ title, intro, saveLabel, saving, children }) {
  return (
    <section className="settings-section">
      <div>
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      <form className="form" onSubmit={saving.handleSubmit}>
        {children}
        <div className="settings-save">
          <button type="submit" className="button-primary" disabled={saving.isSaving}>
            {saving.isSaving ? "Saving…" : saveLabel}
          </button>
          {saving.message && (
            <p className={saving.message.isError ? "form-error" : undefined} role="status">{saving.message.text}</p>
          )}
        </div>
      </form>
    </section>
  );
}

function DetailsForm() {
  const { user, profile, updateProfile } = useAuth();
  const [name, setName] = useState(profile?.full_name || user?.user_metadata?.full_name || "");
  const saving = useSave(() => updateProfile({ full_name: name.trim() }));

  return (
    <SettingsSection title="Your details" saveLabel="Save details" saving={saving}>
      <label>
        Name
        <input type="text" required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <p className="settings-email">Signed in as {user?.email}</p>
    </SettingsSection>
  );
}

function PreferencesForm() {
  const { preferences, savePreferences } = useAuth();
  const savedInterests = Array.isArray(preferences?.interests) ? preferences.interests : [];
  // Interests picked in earlier versions of the app stay visible, so they can still be turned off
  const options = [...new Set([...TRAVEL_STYLES, ...savedInterests])];
  const [interests, setInterests] = useState(savedInterests);
  const [spending, setSpending] = useState(preferences?.budget_range || "Moderate");
  const saving = useSave(() => savePreferences({ interests, budget_range: spending }));

  const toggle = (interest) =>
    setInterests(interests.includes(interest) ? interests.filter((item) => item !== interest) : [...interests, interest]);

  return (
    <SettingsSection
      title="Travel preferences"
      intro="New trips start with these, and they decide which places you see on your home page."
      saveLabel="Save preferences"
      saving={saving}
    >
      <fieldset className="choice-field">
        <legend>What do you enjoy?</legend>
        <div className="filter-row">
          {options.map((option) => (
            <button key={option} type="button" aria-pressed={interests.includes(option)} onClick={() => toggle(option)}>
              {option}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        Spending level
        <select value={spending} onChange={(event) => setSpending(event.target.value)}>
          {SPENDING_LEVELS.map((level) => <option key={level}>{level}</option>)}
        </select>
      </label>
    </SettingsSection>
  );
}

function PasswordForm() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const saving = useSave(async () => {
    const result = await updatePassword(password);
    if (!result.error) setPassword("");
    return result;
  });

  return (
    <SettingsSection title="Password" saveLabel="Change password" saving={saving}>
      <PasswordField label="New password" isNew value={password} onChange={setPassword} />
    </SettingsSection>
  );
}
