/** Returns the first broken password rule, or "" if the password is fine. */
export function passwordProblem(pw) {
  if (pw.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Z]/.test(pw)) return "Password must contain at least one capital letter.";
  if (!/[^A-Za-z0-9]/.test(pw)) return "Password must contain at least one special character (e.g. ! @ # $).";
  return "";
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
