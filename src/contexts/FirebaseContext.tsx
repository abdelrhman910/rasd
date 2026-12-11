import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  AuditRequestRecord,
  AuditStatus,
  BOOTSTRAPPED_ADMIN_EMAIL,
  ForecastBookmarkRecord,
  SavedProjectRecord,
  UserPrivateInfoRecord,
  UserProfileRecord,
  UserSector,
  createAuditRequest,
  createForecastBookmark,
  deleteAuditRequest,
  deleteForecastBookmark,
  listAuditRequests,
  listForecastBookmarks,
  listSavedProjects,
  syncUserOnSignIn,
  toggleSavedProjectDb,
  updateAuditRequestStatusAdmin,
  updateUserAccountSettings,
} from '../services/rasdDb';
import { ForecastScenario, ForecastTabId } from '../types/growthForecast';
import { ProjectId } from '../types/spatia';

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  needsEmailVerification: boolean;
  isAdmin: boolean;
  profile: UserProfileRecord | null;
  privateInfo: UserPrivateInfoRecord | null;
  auditRequests: AuditRequestRecord[];
  adminAuditRequests: AuditRequestRecord[];
  forecastBookmarks: ForecastBookmarkRecord[];
  savedProjects: SavedProjectRecord[];
  loadingData: boolean;
  signingIn: boolean;
  authError: string | null;
  pendingForecastJump: { year: number; scenario: ForecastScenario; tab: ForecastTabId } | null;
  clearPendingForecastJump: () => void;
  setPendingForecastJump: (jump: { year: number; scenario: ForecastScenario; tab: ForecastTabId }) => void;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  createAccountWithEmail: (fullName: string, email: string, password: string) => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<void>;
  refreshAuthVerification: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  refreshAllData: () => Promise<void>;
  saveProfile: (input: {
    displayName: string;
    company: string;
    sector: UserSector;
    phone: string;
  }) => Promise<void>;
  submitAuditInquiry: (input: {
    fullName: string;
    workEmail: string;
    company: string;
    industry: 'telecom' | 'realestate' | 'urban';
    targetLocation: string;
    projectScope: string;
  }) => Promise<string>;
  setAuditStatusAdmin: (requestId: string, status: AuditStatus) => Promise<void>;
  removeAuditRequest: (requestId: string) => Promise<void>;
  addForecastBookmark: (input: {
    year: number;
    scenario: ForecastScenario;
    tab: ForecastTabId;
    title: string;
    note?: string;
  }) => Promise<void>;
  removeForecastBookmark: (bookmarkId: string) => Promise<void>;
  toggleSavedProject: (projectId: ProjectId) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

function mapAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Console (Authentication -> Sign-in method -> Email/Password).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by the browser. Please allow popups to sign in.';
    default:
      return err instanceof Error ? err.message : 'Unable to complete authentication.';
  }
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfoRecord | null>(null);
  const [auditRequests, setAuditRequests] = useState<AuditRequestRecord[]>([]);
  const [adminAuditRequests, setAdminAuditRequests] = useState<AuditRequestRecord[]>([]);
  const [forecastBookmarks, setForecastBookmarks] = useState<ForecastBookmarkRecord[]>([]);
  const [savedProjects, setSavedProjects] = useState<SavedProjectRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [pendingForecastJump, setPendingForecastJump] = useState<{
    year: number;
    scenario: ForecastScenario;
    tab: ForecastTabId;
  } | null>(null);

  const needsEmailVerification = Boolean(user && !user.emailVerified);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (profile?.role === 'admin' || user.email === BOOTSTRAPPED_ADMIN_EMAIL)
  );

  const loadUserWorkspace = useCallback(async (activeUser: User) => {
    if (!activeUser.emailVerified) {
      setProfile(null);
      setPrivateInfo(null);
      setAuditRequests([]);
      setAdminAuditRequests([]);
      setForecastBookmarks([]);
      setSavedProjects([]);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    try {
      const synced = await syncUserOnSignIn(activeUser);
      setProfile(synced.profile);
      setPrivateInfo(synced.privateInfo);

      const userIsAdmin =
        activeUser.emailVerified &&
        (synced.profile.role === 'admin' || activeUser.email === BOOTSTRAPPED_ADMIN_EMAIL);

      const [myAudits, bookmarks, projects, allAudits] = await Promise.all([
        listAuditRequests(activeUser.uid, false),
        listForecastBookmarks(activeUser.uid),
        listSavedProjects(activeUser.uid),
        userIsAdmin ? listAuditRequests(activeUser.uid, true) : Promise.resolve([]),
      ]);

      setAuditRequests(myAudits);
      setForecastBookmarks(bookmarks);
      setSavedProjects(projects);
      setAdminAuditRequests(allAudits);
    } catch (err) {
      console.error('Failed loading Firebase workspace:', err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        await loadUserWorkspace(nextUser);
      } else {
        setProfile(null);
        setPrivateInfo(null);
        setAuditRequests([]);
        setAdminAuditRequests([]);
        setForecastBookmarks([]);
        setSavedProjects([]);
      }
    });
    return unsub;
  }, [loadUserWorkspace]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(null);
      } else {
        setAuthError(mapAuthError(err));
      }
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string): Promise<boolean> => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return true;
    } catch (err: unknown) {
      setAuthError(mapAuthError(err));
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const createAccountWithEmail = useCallback(
    async (fullName: string, email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      setSigningIn(true);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim().slice(0, 80) });
        }
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Verification email rate limits should not block account creation feedback
        }
        setUser({ ...cred.user } as User);
        return true;
      } catch (err: unknown) {
        setAuthError(mapAuthError(err));
        return false;
      } finally {
        setSigningIn(false);
      }
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string): Promise<boolean> => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return true;
    } catch (err: unknown) {
      setAuthError(mapAuthError(err));
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    setAuthError(null);
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err: unknown) {
      setAuthError(mapAuthError(err));
    }
  }, []);

  const refreshAuthVerification = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    setAuthError(null);
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const refreshedUser = auth.currentUser;
    setUser(refreshedUser);
    if (refreshedUser.emailVerified) {
      await loadUserWorkspace(refreshedUser);
      return true;
    }
    return false;
  }, [loadUserWorkspace]);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const refreshAllData = useCallback(async () => {
    if (!user) return;
    await loadUserWorkspace(user);
  }, [user, loadUserWorkspace]);

  const saveProfile = useCallback(
    async (input: {
      displayName: string;
      company: string;
      sector: UserSector;
      phone: string;
    }) => {
      if (!user || !user.emailVerified) throw new Error('Verified sign in required');
      await updateUserAccountSettings(user.uid, {
        ...input,
        email: user.email || privateInfo?.email || '',
      });
      await loadUserWorkspace(user);
    },
    [user, privateInfo, loadUserWorkspace]
  );

  const submitAuditInquiry = useCallback(
    async (input: {
      fullName: string;
      workEmail: string;
      company: string;
      industry: 'telecom' | 'realestate' | 'urban';
      targetLocation: string;
      projectScope: string;
    }) => {
      if (!user || !user.emailVerified) throw new Error('Verified sign in required');
      const result = await createAuditRequest(user.uid, input);
      const refreshed = await listAuditRequests(user.uid, false);
      setAuditRequests(refreshed);
      if (isAdmin) {
        setAdminAuditRequests(await listAuditRequests(user.uid, true));
      }
      return result.referenceCode;
    },
    [user, isAdmin]
  );

  const setAuditStatusAdmin = useCallback(
    async (requestId: string, status: AuditStatus) => {
      if (!user || !isAdmin) return;
      await updateAuditRequestStatusAdmin(requestId, status);
      const [myAudits, allAudits] = await Promise.all([
        listAuditRequests(user.uid, false),
        listAuditRequests(user.uid, true),
      ]);
      setAuditRequests(myAudits);
      setAdminAuditRequests(allAudits);
    },
    [user, isAdmin]
  );

  const removeAuditRequest = useCallback(
    async (requestId: string) => {
      if (!user) return;
      await deleteAuditRequest(requestId);
      setAuditRequests((prev) => prev.filter((item) => item.id !== requestId));
      setAdminAuditRequests((prev) => prev.filter((item) => item.id !== requestId));
    },
    [user]
  );

  const addForecastBookmark = useCallback(
    async (input: {
      year: number;
      scenario: ForecastScenario;
      tab: ForecastTabId;
      title: string;
      note?: string;
    }) => {
      if (!user || !user.emailVerified) throw new Error('Verified sign in required');
      await createForecastBookmark(user.uid, input);
      setForecastBookmarks(await listForecastBookmarks(user.uid));
    },
    [user]
  );

  const removeForecastBookmark = useCallback(
    async (bookmarkId: string) => {
      if (!user) return;
      await deleteForecastBookmark(bookmarkId);
      setForecastBookmarks((prev) => prev.filter((item) => item.id !== bookmarkId));
    },
    [user]
  );

  const toggleSavedProject = useCallback(
    async (projectId: ProjectId) => {
      if (!user || !user.emailVerified) throw new Error('Verified sign in required');
      const currentlySaved = savedProjects.some((p) => p.projectId === projectId);
      await toggleSavedProjectDb(user.uid, projectId, currentlySaved);
      setSavedProjects(await listSavedProjects(user.uid));
    },
    [user, savedProjects]
  );

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        user,
        needsEmailVerification,
        isAdmin,
        profile,
        privateInfo,
        auditRequests,
        adminAuditRequests,
        forecastBookmarks,
        savedProjects,
        loadingData,
        signingIn,
        authError,
        pendingForecastJump,
        clearPendingForecastJump: () => setPendingForecastJump(null),
        setPendingForecastJump,
        clearAuthError: () => setAuthError(null),
        signInWithGoogle,
        signInWithEmail,
        createAccountWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        refreshAuthVerification,
        signOutUser,
        refreshAllData,
        saveProfile,
        submitAuditInquiry,
        setAuditStatusAdmin,
        removeAuditRequest,
        addForecastBookmark,
        removeForecastBookmark,
        toggleSavedProject,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
