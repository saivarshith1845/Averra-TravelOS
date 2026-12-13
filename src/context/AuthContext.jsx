import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { userService } from "../services/userService";

// Personal data cached in the browser, cleared on sign-out so the next person can't see it
const CACHED_USER_DATA_KEYS = [
  "travelos_user_profile",
  "travelos_user_preferences",
  "travelos_favorite_destinations",
  "travelos_active_trip",
];

const NOT_CONFIGURED_MESSAGE =
  "Sign-in isn't set up yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.";
const UNREACHABLE_MESSAGE = "We can't reach the sign-in service. Check your connection and try again.";


const AUTH_MESSAGES = {
  invalid_credentials: "That email and password don't match. Try again, or reset your password.",
  email_not_confirmed: "Confirm your email first. The link is in your inbox.",
  user_already_exists: "There's already an account with this email. Sign in instead.",
  email_exists: "There's already an account with this email. Sign in instead.",
  email_address_invalid: "That email address doesn't look right. Check it and try again.",
  weak_password: "That password is too easy to guess. Try a longer one.",
  same_password: "That's already your password. Choose a different one.",
  signup_disabled: "New accounts are closed at the moment.",
  over_email_send_rate_limit: "We've sent too many emails. Wait a few minutes, then try again.",
  over_request_rate_limit: "Too many attempts. Wait a few minutes, then try again.",
};

/** Plain wording for a sign-in error. The original goes to the console, not the page. */
function describeAuthError(error, fallback) {
  console.error("Auth request failed:", error);
  if (AUTH_MESSAGES[error?.code]) return AUTH_MESSAGES[error.code];
  const isOffline = error?.status === 0 || /fetch|network/i.test(error?.message || "");
  return isOffline ? UNREACHABLE_MESSAGE : fallback;
}

const AuthContext = createContext({
  user: null,
  session: null,
  profile: null,
  preferences: null,
  favorites: [],
  loading: true,
  loadingUserData: false,
  error: null,
  signUp: async () => {},
  signIn: async () => {},
  signOut: async () => {},
  resetPassword: async () => {},
  updatePassword: async () => {},
  updateProfile: async () => {},
  savePreferences: async () => {},
  toggleFavorite: async () => {},
  isFavorite: () => false,
  refreshUserData: async () => {},
});

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("travelos_favorite_destinations");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);
  const [loadingUserData, setLoadingUserData] = useState(false);
  const [error, setError] = useState(null);

  // Centralized user data loader (Profile, Travel Preferences, Favorites)
  const loadUserData = async (currentUser) => {
    if (!currentUser) {
      setProfile(null);
      setPreferences(null);
      setLoadingUserData(false);
      return;
    }

    setLoadingUserData(true);
    try {
      const [profData, prefData, favsData] = await Promise.all([
        userService.getProfile(),
        userService.getPreferences(),
        userService.getFavorites(),
      ]);

      if (profData) {
        setProfile(profData);
      }

      if (prefData) {
        setPreferences(prefData);
      }

      if (Array.isArray(favsData)) {
        setFavorites(favsData);
        try {
          localStorage.setItem("travelos_favorite_destinations", JSON.stringify(favsData));
        } catch (e) {
          console.error("Failed to sync favorites to localStorage:", e);
        }
      }
    } catch (err) {
      console.warn("Failed to load user data from Supabase:", err);
    } finally {
      setLoadingUserData(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        const { data, error: sessionErr } = await supabase.auth.getSession();
        if (sessionErr) {
          console.warn("Error reading initial auth session:", sessionErr.message);
        }

        const currentSession = data?.session ?? null;
        if (isMounted) {
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
        }

        if (currentSession?.user) {
          await loadUserData(currentSession.user);
        }
      } catch (err) {
        console.error("Auth initialization failed:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    initAuth();

    // Listen to real-time auth changes (Sign In, Sign Out, Token Refresh)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        if (!isMounted) return;
        setSession(newSession);
        setUser(newSession?.user ?? null);

        if (newSession?.user) {
          await loadUserData(newSession.user);
        } else {
          setProfile(null);
          setPreferences(null);
        }
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // 1. Sign Up
  const signUp = async (email, password, fullName) => {
    setError(null);

    if (!isSupabaseConfigured()) {
      const msg = NOT_CONFIGURED_MESSAGE;
      setError(msg);
      return { data: null, error: msg };
    }

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signUpError) throw signUpError;

      const hasSession = !!data?.session;
      const requireEmailConfirmation = data?.user && !data?.session;

      if (hasSession && data?.user) {
        try {
          await userService.updateProfile({ full_name: fullName, email });
          await loadUserData(data.user);
        } catch (profErr) {
          console.warn("[AuthContext] Profile sync during signup warning:", profErr);
        }
      }

      return { data, error: null, requireEmailConfirmation };
    } catch (err) {
      const msg = describeAuthError(err, "Your account wasn't created. Try again.");
      setError(msg);
      return { data: null, error: msg };
    }
  };

  // 2. Sign In
  const signIn = async (email, password) => {
    setError(null);

    if (!isSupabaseConfigured()) {
      const msg = NOT_CONFIGURED_MESSAGE;
      setError(msg);
      return { data: null, error: msg };
    }

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      if (data?.user) {
        await loadUserData(data.user);
      }

      return { data, error: null };
    } catch (err) {
      const msg = describeAuthError(err, "We couldn't sign you in. Try again.");
      setError(msg);
      return { data: null, error: msg };
    }
  };

  // 3. Sign Out
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Sign out warning:", err);
    } finally {
      CACHED_USER_DATA_KEYS.forEach((key) => localStorage.removeItem(key));
      setSession(null);
      setUser(null);
      setProfile(null);
      setPreferences(null);
      setFavorites([]);
      setError(null);
    }
  };

  // 4. Reset Password
  const resetPassword = async (email) => {
    setError(null);

    if (!isSupabaseConfigured()) {
      const msg = NOT_CONFIGURED_MESSAGE;
      setError(msg);
      return { data: null, error: msg };
    }

    try {
      const redirectUrl = `${window.location.origin}/reset-password`;
      const { data, error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        { redirectTo: redirectUrl }
      );

      if (resetError) throw resetError;
      return { data, error: null };
    } catch (err) {
      const msg = describeAuthError(err, "The email wasn't sent. Try again.");
      setError(msg);
      return { data: null, error: msg };
    }
  };

  // 5. Update Password
  const updatePassword = async (newPassword) => {
    setError(null);
    try {
      const { data, error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;
      return { data, error: null };
    } catch (err) {
      const msg = describeAuthError(err, "Your password wasn't changed. Try again.");
      setError(msg);
      return { data: null, error: msg };
    }
  };

  // 6. Update Profile
  const updateProfile = async (updates) => {
    if (!user) return { data: null, error: "Sign in first" };
    try {
      const updated = await userService.updateProfile(updates);
      if (updated) {
        setProfile(updated);
      }
      return { data: updated, error: null };
    } catch (err) {
      console.error("Couldn't save settings:", err);
      return { data: null, error: "Your changes weren't saved. Try again." };
    }
  };

  // 7. Save Travel Preferences
  const savePreferences = async (prefData) => {
    if (!user) return { data: null, error: "Sign in first" };
    try {
      const updated = await userService.savePreferences(prefData);
      if (updated) {
        setPreferences(updated);
      }
      return { data: updated, error: null };
    } catch (err) {
      console.error("Couldn't save settings:", err);
      return { data: null, error: "Your changes weren't saved. Try again." };
    }
  };

  // 8. Toggle Destination Favorite (Synchronized across all components)
  const toggleFavorite = async (destinationId) => {
    if (!destinationId) return { success: false, isFav: false };
    const currentFav = favorites.includes(destinationId);
    const nextFavs = currentFav
      ? favorites.filter((id) => id !== destinationId)
      : [...favorites, destinationId];

    // Optimistic UI update
    setFavorites(nextFavs);
    try {
      localStorage.setItem("travelos_favorite_destinations", JSON.stringify(nextFavs));
    } catch (e) {
      console.error(e);
    }

    if (!user) {
      return { success: true, isFav: !currentFav };
    }

    try {
      if (currentFav) {
        await userService.removeFavorite(destinationId);
      } else {
        await userService.addFavorite(destinationId);
      }
      return { success: true, isFav: !currentFav };
    } catch (err) {
      console.error("Failed to toggle favorite in Supabase:", err);
      // Rollback on server error
      setFavorites(favorites);
      return { success: false, isFav: currentFav, error: err.message };
    }
  };

  const isFavorite = (destinationId) => {
    return favorites.includes(destinationId);
  };

  const refreshUserData = async () => {
    if (user) {
      await loadUserData(user);
    }
  };

  const value = {
    user,
    session,
    profile,
    preferences,
    favorites,
    loading,
    loadingUserData,
    error,
    isAuthenticated: !!user,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    savePreferences,
    toggleFavorite,
    isFavorite,
    refreshUserData,
    isConfigured: isSupabaseConfigured(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
