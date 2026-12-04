import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import toast from "react-hot-toast";
import AuthShell from "./AuthShell";
import PasswordInput from "../../components/form/PasswordInput";
import GoogleButton from "../../components/form/GoogleButton";
import Spinner from "../../components/ui/Spinner";
import useAuth from "../../hooks/useAuth";
import { getErrorMessage } from "../../lib/errors";
import { isEmail } from "../../lib/validators";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!isEmail(email)) found.email = "Please enter a valid email address.";
    if (!password) found.password = "Please enter your password.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await login(email.trim(), password);
      toast.success("Logged in. Welcome back!");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const message = getErrorMessage(err);
      // Point the message at the field it is about.
      if (err.code === "auth/wrong-password") setErrors({ password: message });
      else if (err.code === "auth/user-not-found" || err.code === "auth/invalid-email") setErrors({ email: message });
      else if (err.code === "auth/invalid-credential") setErrors({ email: " ", password: message });
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see your dashboard."
      points={["Pick up your work sheet where you left it", "HR: verify staff and request salaries", "Admin: pay approved salaries by card"]}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setErrors({}); }}
            className={`input ${errors.email ? "input-error" : ""}`}
            placeholder="you@company.com"
            autoComplete="email"
          />
          {errors.email?.trim() && <p className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setErrors({}); }}
            error={errors.password}
            placeholder="Your password"
            autoComplete="current-password"
          />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy && <Spinner className="size-4 !text-white" />} {busy ? "Logging in…" : "Log in"}
        </button>

        <div className="flex items-center gap-3 text-xs font-semibold text-ink-400">
          <span className="h-px flex-1 bg-ink-100" /> OR <span className="h-px flex-1 bg-ink-100" />
        </div>
        <GoogleButton redirectTo={redirectTo} />

        <p className="text-center text-sm text-ink-600">
          New to StaffPulse? <Link to="/register" className="font-bold text-pulse-700 hover:underline">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
