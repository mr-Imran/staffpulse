import { useEffect, useRef, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { auth, googleProvider } from "../lib/firebase";
import { publicApi, TOKEN_KEY } from "../lib/api";
import { getErrorMessage } from "../lib/errors";
import { AuthContext } from "./auth-context";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  // While an explicit login/register flow runs, it owns the token exchange.
  const flowRunning = useRef(false);

  /**
   * Swaps the Firebase ID token for an API token. A fired account is refused
   * by the server; it is signed out here and the error is passed on.
   */
  async function establish(fbUser) {
    if (!fbUser) {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      return null;
    }
    try {
      const idToken = await fbUser.getIdToken();
      const { data } = await publicApi.post("/jwt", { idToken });
      localStorage.setItem(TOKEN_KEY, data.token);
      queryClient.setQueryData(["role", fbUser.email?.toLowerCase()], { role: data.role, isFired: false });
      setUser(fbUser);
      return data;
    } catch (err) {
      localStorage.removeItem(TOKEN_KEY);
      await signOut(auth);
      setUser(null);
      throw err;
    }
  }

  // Restores the session on reload, so private routes don't bounce to login.
  useEffect(() => {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (flowRunning.current) return;
      try {
        await establish(fbUser);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runFlow(fn) {
    flowRunning.current = true;
    try {
      return await fn();
    } finally {
      flowRunning.current = false;
      setLoading(false);
    }
  }

  const login = (email, password) =>
    runFlow(async () => {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return establish(cred.user);
    });

  /** Creates the Firebase account, saves the profile, then logs in. */
  const register = ({ email, password, name, photo, ...profile }) =>
    runFlow(async () => {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      try {
        await updateProfile(cred.user, { displayName: name, photoURL: photo });
        const idToken = await cred.user.getIdToken();
        await publicApi.post("/users", { idToken, name, photo, ...profile });
      } catch (err) {
        // Don't leave a Firebase account without a profile behind.
        await cred.user.delete().catch(() => {});
        throw err;
      }
      return establish(cred.user);
    });

  /** Google sign-in; first-time users are saved as employees. */
  const googleLogin = () =>
    runFlow(async () => {
      const cred = await signInWithPopup(auth, googleProvider);
      const idToken = await cred.user.getIdToken();
      await publicApi.post("/users", {
        idToken,
        name: cred.user.displayName,
        photo: cred.user.photoURL,
      });
      return establish(cred.user);
    });

  const logout = async () => {
    localStorage.removeItem(TOKEN_KEY);
    await signOut(auth);
    setUser(null);
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
