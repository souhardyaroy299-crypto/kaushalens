import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import type { LanguageCode, PlatformSettings, UserProfile } from '../types';
import { DEFAULT_PLATFORM_SETTINGS, fetchPlatformSettings } from '../services/dataService';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  needsOnboarding: boolean;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  settings: PlatformSettings;
  refreshSettings: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  completeOnboarding: (data: {
    name: string;
    requestedRole: 'learner' | 'instructor';
    preferredLanguage: LanguageCode;
  }) => Promise<void>;
  logout: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
  isAdmin: boolean;
  isInstructor: boolean;
  isApproved: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const LANG_STORAGE_KEY = 'kaushallens_lang';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'bn' || saved === 'hi' || saved === 'en') return saved;
    return 'en';
  });

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const next = await fetchPlatformSettings();
      setSettings(next);
    } catch {
      // Fall back to safe defaults if settings doc is not created yet
      setSettings(DEFAULT_PLATFORM_SETTINGS);
    }
  }, []);

  const loadUserProfile = useCallback(
    async (user: FirebaseUser) => {
      try {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile(data);
          setNeedsOnboarding(false);
          if (data.preferredLanguage) {
            setLanguage(data.preferredLanguage);
          }
          // Touch lastActiveAt lightly without failing flow
          updateDoc(ref, { lastActiveAt: serverTimestamp(), updatedAt: serverTimestamp() }).catch(() => {});
          return;
        }

        // Automatically provision the bootstrapped Super Admin account securely
        const isOwnerAdmin =
          user.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
        if (isOwnerAdmin) {
          const adminProfile: UserProfile = {
            id: user.uid,
            name: (user.displayName || 'Platform Administrator').slice(0, 100),
            email: user.email!,
            role: 'super_admin',
            requestedRole: 'instructor',
            preferredLanguage: language,
            approvalStatus: 'approved',
            bio: 'KaushalLens Super Administrator',
            photoUrl: (user.photoURL || '').slice(0, 500),
          };
          await setDoc(ref, {
            ...adminProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastActiveAt: serverTimestamp(),
          });
          setProfile(adminProfile);
          setNeedsOnboarding(false);
          return;
        }

        setProfile(null);
        setNeedsOnboarding(true);
      } catch (error) {
        console.error('Failed to load profile:', error);
        setAuthError('Unable to load your account profile right now. Please try again.');
      }
    },
    [language, setLanguage],
  );

  useEffect(() => {
    testConnection();
    refreshSettings();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await loadUserProfile(user);
      } else {
        setProfile(null);
        setNeedsOnboarding(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadUserProfile, refreshSettings]);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Google sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Could not complete Google sign-in. Please allow popups and try again.');
      }
    }
  }, []);

  const completeOnboarding = useCallback(
    async (data: {
      name: string;
      requestedRole: 'learner' | 'instructor';
      preferredLanguage: LanguageCode;
    }) => {
      if (!firebaseUser || !firebaseUser.email) return;
      setAuthError(null);
      const path = `users/${firebaseUser.uid}`;
      try {
        const cleanName = data.name.trim().slice(0, 100);
        if (!cleanName) {
          setAuthError('Please enter your full name.');
          return;
        }
        const payload = {
          id: firebaseUser.uid,
          name: cleanName,
          email: firebaseUser.email,
          role: 'learner' as const,
          requestedRole: data.requestedRole,
          preferredLanguage: data.preferredLanguage,
          approvalStatus: 'pending' as const,
          bio: '',
          photoUrl: (firebaseUser.photoURL || '').slice(0, 500),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastActiveAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'users', firebaseUser.uid), payload);
        setProfile(payload);
        setLanguage(data.preferredLanguage);
        setNeedsOnboarding(false);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [firebaseUser, setLanguage],
  );

  const refreshProfile = useCallback(async () => {
    if (firebaseUser) await loadUserProfile(firebaseUser);
  }, [firebaseUser, loadUserProfile]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setNeedsOnboarding(false);
  }, []);

  const isAdmin =
    Boolean(profile?.role === 'super_admin') ||
    Boolean(
      firebaseUser?.emailVerified &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
    );
  const isInstructor = Boolean(profile?.role === 'instructor') || isAdmin;
  const isApproved = Boolean(profile?.approvalStatus === 'approved') || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        needsOnboarding,
        language,
        setLanguage,
        settings,
        refreshSettings,
        refreshProfile,
        loginWithGoogle,
        completeOnboarding,
        logout,
        authError,
        clearAuthError: () => setAuthError(null),
        isAdmin,
        isInstructor,
        isApproved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
