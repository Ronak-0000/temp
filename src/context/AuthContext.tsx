import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  signInWithGoogle,
  signInAsCitizen,
  logOut,
  testConnection,
} from '../firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: () => Promise<User>;
  signInAsGuest: (name?: string, email?: string) => Promise<User>;
  signOut: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => {
    throw new Error('AuthContext not initialized');
  },
  signInAsGuest: async () => {
    throw new Error('AuthContext not initialized');
  },
  signOut: async () => {},
  authError: null,
  clearAuthError: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Test connection on boot
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      const loggedUser = await signInWithGoogle();
      setUser(loggedUser);
      return loggedUser;
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      let message = 'Google sign-in encountered an issue.';
      if (err?.code === 'auth/popup-blocked') {
        message = 'Popup was blocked by your browser. Please allow popups or use 1-Click Citizen Sign-in below.';
      } else if (err?.code === 'auth/cancelled-popup-request' || err?.code === 'auth/popup-closed-by-user') {
        message = 'Sign-in popup was closed before completion.';
      } else if (err?.message) {
        message = err.message;
      }
      setAuthError(message);
      throw new Error(message);
    }
  };

  const handleSignInAsGuest = async (
    name: string = 'Citizen Requester',
    email: string = 'citizen@caseloop.app'
  ) => {
    setAuthError(null);
    try {
      const guestUser = await signInAsCitizen(name, email);
      setUser(guestUser);
      return guestUser;
    } catch (err: any) {
      console.error('Guest sign-in error:', err);
      const message = err?.message || 'Failed to sign in as citizen.';
      setAuthError(message);
      throw new Error(message);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    try {
      await logOut();
      setUser(null);
    } catch (err: any) {
      console.error('Sign-out failed:', err);
      setAuthError(err?.message || 'Failed to sign out');
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn: handleSignIn,
        signInAsGuest: handleSignInAsGuest,
        signOut: handleSignOut,
        authError,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
