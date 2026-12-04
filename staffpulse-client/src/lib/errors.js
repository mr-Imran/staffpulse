const FIREBASE_MESSAGES = {
  "auth/invalid-credential": "Email or password doesn't match. Please check both and try again.",
  "auth/wrong-password": "Password doesn't match.",
  "auth/user-not-found": "Email doesn't match any account.",
  "auth/invalid-email": "That email address isn't valid.",
  "auth/email-already-in-use": "An account with this email already exists. Try logging in instead.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/popup-closed-by-user": "The sign-in window was closed before finishing.",
  "auth/cancelled-popup-request": "The sign-in window was closed before finishing.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/invalid-api-key": "Firebase isn't configured. Check the VITE_FIREBASE_* variables.",
};

/** Turns Firebase, Axios and plain errors into a sentence for a toast. */
export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (!err) return fallback;
  if (err.code && FIREBASE_MESSAGES[err.code]) return FIREBASE_MESSAGES[err.code];
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === "ERR_NETWORK") return "Can't reach the server. Please try again shortly.";
  return err.message || fallback;
}
