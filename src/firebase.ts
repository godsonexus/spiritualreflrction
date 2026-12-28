import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
function createFirestoreInstance() {
  if (typeof window !== 'undefined') {
    try {
      return initializeFirestore(
        app,
        { experimentalForceLongPolling: true },
        firebaseConfig.firestoreDatabaseId,
      );
    } catch {
      // Fallback if Firestore instance was already initialized for this app/database
    }
  }
  return getFirestore(app, firebaseConfig.firestoreDatabaseId);
}
export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAP_ADMIN_EMAIL = 'godsonfc@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(retries = 1): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    const code = getFirebaseAuthErrorCode(error);
    // permission-denied confirms the Firestore backend responded normally
    if (code === 'permission-denied') {
      return true;
    }
    const isOfflineError =
      error instanceof Error && error.message.toLowerCase().includes('the client is offline');
    if (isOfflineError && retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return testConnection(retries - 1);
    }
    if (isOfflineError && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

if (typeof window !== 'undefined') {
  testConnection();
}

export interface AuthActionResult {
  user: User | null;
  cancelled?: boolean;
  errorCode?: string;
  errorMessage?: string;
  verificationSent?: boolean;
}

export type GoogleSignInResult = AuthActionResult;

function getFirebaseAuthErrorCode(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code?: unknown }).code)
    : '';
}

function mapEmailAuthErrorMessage(code: string, fallback: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email address. Try signing in instead.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Console yet. Enable it under Authentication > Sign-in method, or use Google Sign-In.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to authentication service. Check your connection and try again.';
    default:
      return fallback;
  }
}

let activeGoogleSignInPromise: Promise<AuthActionResult> | null = null;

export async function signInWithGoogle(): Promise<AuthActionResult> {
  if (activeGoogleSignInPromise) {
    return activeGoogleSignInPromise;
  }

  activeGoogleSignInPromise = (async (): Promise<AuthActionResult> => {
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return { user: credential.user };
    } catch (error: unknown) {
      const code = getFirebaseAuthErrorCode(error);

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return {
          user: null,
          cancelled: true,
          errorCode: code,
          errorMessage: 'Sign-in popup was closed before completing.',
        };
      }

      if (code === 'auth/popup-blocked') {
        return {
          user: null,
          errorCode: code,
          errorMessage: 'Sign-in popup was blocked by your browser. Please allow popups and try again.',
        };
      }

      if (code === 'auth/unauthorized-domain') {
        return {
          user: null,
          errorCode: code,
          errorMessage: 'This app domain is not authorized for Google Sign-In yet.',
        };
      }

      return {
        user: null,
        errorCode: code,
        errorMessage: error instanceof Error ? error.message : 'Unable to sign in with Google.',
      };
    } finally {
      activeGoogleSignInPromise = null;
    }
  })();

  return activeGoogleSignInPromise;
}

export async function signInWithEmail(email: string, password: string): Promise<AuthActionResult> {
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { user: credential.user };
  } catch (error: unknown) {
    const code = getFirebaseAuthErrorCode(error);
    return {
      user: null,
      errorCode: code,
      errorMessage: mapEmailAuthErrorMessage(
        code,
        error instanceof Error ? error.message : 'Unable to sign in with email and password.',
      ),
    };
  }
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName?: string,
): Promise<AuthActionResult> {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const trimmedName = (displayName || '').trim().slice(0, 80);
    if (trimmedName) {
      try {
        await updateProfile(credential.user, { displayName: trimmedName });
      } catch {
        // Non-blocking profile update
      }
    }
    let verificationSent = false;
    try {
      await sendEmailVerification(credential.user);
      verificationSent = true;
    } catch {
      verificationSent = false;
    }
    return { user: credential.user, verificationSent };
  } catch (error: unknown) {
    const code = getFirebaseAuthErrorCode(error);
    return {
      user: null,
      errorCode: code,
      errorMessage: mapEmailAuthErrorMessage(
        code,
        error instanceof Error ? error.message : 'Unable to create your account.',
      ),
    };
  }
}

export async function sendPasswordReset(
  email: string,
): Promise<{ ok: boolean; errorCode?: string; errorMessage?: string }> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return { ok: true };
  } catch (error: unknown) {
    const code = getFirebaseAuthErrorCode(error);
    return {
      ok: false,
      errorCode: code,
      errorMessage: mapEmailAuthErrorMessage(
        code,
        error instanceof Error ? error.message : 'Unable to send password reset email.',
      ),
    };
  }
}

export async function resendVerificationEmail(): Promise<{ ok: boolean; errorMessage?: string }> {
  if (!auth.currentUser) {
    return { ok: false, errorMessage: 'No active account session found.' };
  }
  try {
    await sendEmailVerification(auth.currentUser);
    return { ok: true };
  } catch (error: unknown) {
    const code = getFirebaseAuthErrorCode(error);
    return {
      ok: false,
      errorMessage: mapEmailAuthErrorMessage(
        code,
        error instanceof Error ? error.message : 'Unable to resend verification email right now.',
      ),
    };
  }
}

export async function reloadCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  if (auth.currentUser.emailVerified) {
    await auth.currentUser.getIdToken(true);
  }
  return auth.currentUser;
}

export async function logOutFirebase() {
  return signOut(auth);
}
