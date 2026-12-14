import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import CaptionedPhoto from "../components/CaptionedPhoto";
import ChoiceBar from "../components/ChoiceBar";
import InterestChips from "../components/InterestChips";
import PasswordField from "../components/PasswordField";
import PlacePhoto from "../components/PlacePhoto";
import TravelerCard from "../components/TravelerCard";
import { LoadingState } from "../components/UXStates";
import { useAuth } from "../context/AuthContext";
import { TOUR } from "../data/heroTour.js";
import { photoAt } from "../lib/photos.js";
import { suggestDestinations } from "../lib/suggestions.js";
import { SPENDING_LEVELS, TRAVEL_STYLES } from "../lib/tripDraft.js";
import { moveCards } from "../lib/viewTransition.js";

const SHOWN_FIRST = 4;

export default function SettingsPage() {
  const { profile, loadingUserData } = useAuth();

  // The forms copy these values once, so wait until they're loaded
  if (loadingUserData && !profile) return <LoadingState title="Loading your settings…" />;
  return <Settings key={profile?.id} />;
}

function Settings() {
  const navigate = useNavigate();
  const { user, profile, preferences, signOut } = useAuth();
  const [name, setName] = useState(profile?.full_name || user?.user_metadata?.full_name || "");
  const [interests, setInterests] = useState(Array.isArray(preferences?.interests) ? preferences.interests : []);
  const matches = useMemo(() => suggestDestinations(interests.map((interest) => interest.toLowerCase())).slice(0, SHOWN_FIRST), [interests]);

  const handleSignOut = async () => {
    // Leave first: signing out on a private page would redirect to sign-in
    navigate("/");
    await signOut();
  };

  return (
    <div className="settings-page">
      <header>
        <h1>Settings</h1>
        <p>Tell us how you like to travel, and new trips start from there.</p>
      </header>
      <div className="settings-layout">
        <TravelerCard name={name} place={matches[0]} onSignOut={handleSignOut} />
        <div className="settings-forms">
          <PreferencesForm interests={interests} onChange={setInterests} matches={matches} />
          <DetailsForm name={name} onChange={setName} />
          <PasswordForm />
        </div>
      </div>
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
    setMessage({ id: Date.now(), isError: Boolean(error), text: error ? `That wasn't saved. ${error}` : "Saved" });
    setIsSaving(false);
  };
  return { message, isSaving, handleSubmit };
}

const [NAME_PHOTO, PASSWORD_PHOTO] = ["marrakech", "sydney"].map((id) => TOUR.find((stop) => stop.id === id));

function SettingsSection({ title, intro, photo, saveLabel, saving, children }) {
  return (
    <section className="settings-section">
      {photo && <CaptionedPhoto url={photo.src} width={960} caption={photo.name} />}
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
      <form className="form" onSubmit={saving.handleSubmit}>
        {children}
        <div className="settings-save">
          <button type="submit" className="button-primary" disabled={saving.isSaving}>
            {saving.isSaving ? "Saving…" : saveLabel}
          </button>
          {saving.message && (
            <p key={saving.message.id} className={saving.message.isError ? "form-error" : "settings-saved"} role="status">
              {!saving.message.isError && <Check size={18} strokeWidth={2.5} aria-hidden="true" />}
              {saving.message.text}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

function DetailsForm({ name, onChange }) {
  const { updateProfile } = useAuth();
  const saving = useSave(() => updateProfile({ full_name: name.trim() }));

  return (
    <SettingsSection title="Your name" intro="Only you can see it." photo={NAME_PHOTO} saveLabel="Save name" saving={saving}>
      <label>
        Full name
        <input type="text" required autoComplete="name" value={name} onChange={(event) => onChange(event.target.value)} />
      </label>
    </SettingsSection>
  );
}

function PreferencesForm({ interests, onChange, matches }) {
  const { preferences, savePreferences } = useAuth();
  const savedInterests = Array.isArray(preferences?.interests) ? preferences.interests : [];
  // Interests picked in earlier versions of the app stay visible, so they can still be turned off
  const options = [...new Set([...TRAVEL_STYLES, ...savedInterests])];
  const [spending, setSpending] = useState(preferences?.budget_range || "Moderate");
  const saving = useSave(() => savePreferences({ interests, budget_range: spending }));

  const toggle = (interest) =>
    moveCards(() => onChange(interests.includes(interest) ? interests.filter((item) => item !== interest) : [...interests, interest]));

  return (
    <SettingsSection
      title="How you travel"
      saveLabel="Save preferences"
      saving={saving}
    >
      <InterestChips legend="What do you enjoy?" options={options} chosen={interests} onToggle={toggle} />
      <div className="settings-matches">
        <p>First on your home page</p>
        <ul>
          {matches.map((place) => (
            <li key={place.id} data-card={place.id}>
              <Link to={`/destination/${place.id}`}>
                <PlacePhoto src={photoAt(place.image, 330)} />
                <span>{place.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <ChoiceBar legend="Spending level" options={SPENDING_LEVELS} value={spending} onChange={setSpending} />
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
    <SettingsSection title="Password" photo={PASSWORD_PHOTO} saveLabel="Change password" saving={saving}>
      <PasswordField label="New password" isNew value={password} onChange={setPassword} />
    </SettingsSection>
  );
}
