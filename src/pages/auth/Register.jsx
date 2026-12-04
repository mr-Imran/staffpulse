import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ImagePlus } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import AuthShell from "./AuthShell";
import SelectField from "../../components/form/SelectField";
import PasswordInput from "../../components/form/PasswordInput";
import GoogleButton from "../../components/form/GoogleButton";
import Spinner from "../../components/ui/Spinner";
import useAuth from "../../hooks/useAuth";
import { uploadImage } from "../../lib/imgbb";
import { getErrorMessage } from "../../lib/errors";
import { isEmail, passwordProblem } from "../../lib/validators";

const ROLES = [
  { value: "employee", label: "Employee" },
  { value: "hr", label: "HR Executive" },
];

const DESIGNATIONS = [
  "Sales Assistant",
  "Social Media Executive",
  "Digital Marketer",
  "Customer Support Officer",
  "Content Writer",
  "Accounts Officer",
  "HR Executive",
];

const EMPTY = { name: "", email: "", password: "", role: "", designation: "", bank_account_no: "", salary: "" };

function validate(f, photo) {
  const e = {};
  if (!f.name.trim()) e.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Please enter a valid email address.";
  const pw = passwordProblem(f.password);
  if (pw) e.password = pw;
  if (!f.role) e.role = "Please choose your role.";
  if (!f.designation.trim()) e.designation = "Please enter your designation.";
  if (!/^\d{8,20}$/.test(f.bank_account_no)) e.bank_account_no = "Bank account number should be 8–20 digits.";
  if (!(Number(f.salary) > 0)) e.salary = "Please enter a monthly salary greater than 0.";
  if (!photo) e.photo = "Please upload a profile photo.";
  else if (!photo.type.startsWith("image/")) e.photo = "The photo must be an image file.";
  else if (photo.size > 4 * 1024 * 1024) e.photo = "The photo must be smaller than 4 MB.";
  return e;
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: "" }));
  };

  const pickPhoto = (e) => {
    const file = e.target.files?.[0] || null;
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : "");
    setErrors((x) => ({ ...x, photo: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form, photo);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error(Object.values(found)[0]);
      return;
    }
    setBusy(true);
    try {
      const photoUrl = await uploadImage(photo);
      await register({
        ...form,
        email: form.email.trim(),
        name: form.name.trim(),
        salary: Number(form.salary),
        photo: photoUrl,
      });
      await Swal.fire({
        icon: "success",
        title: "Account created",
        text: `Welcome to StaffPulse, ${form.name.trim().split(" ")[0]}!`,
        confirmButtonColor: "#0d8376",
        timer: 2200,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const err = (k) => errors[k] && <p className="field-error">{errors[k]}</p>;

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join as an employee or an HR executive. Admin accounts are set up by the company."
      points={["Log your daily work in one row", "See every salary you've been paid", "HR tools unlock automatically for HR roles"]}
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 flex items-center gap-4">
          <label className={`relative grid size-20 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed ${errors.photo ? "border-ember-500" : "border-ink-200"} bg-ink-50 hover:border-pulse-400`}>
            {preview ? <img src={preview} alt="Selected profile" className="size-full object-cover" /> : <ImagePlus className="size-7 text-ink-400" />}
            <input type="file" accept="image/*" onChange={pickPhoto} className="sr-only" />
          </label>
          <div>
            <p className="text-sm font-semibold text-ink-800">Profile photo</p>
            <p className="text-xs text-ink-500">JPG or PNG, up to 4 MB. Click the box to upload.</p>
            {err("photo")}
          </div>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" value={form.name} onChange={set("name")} className={`input ${errors.name ? "input-error" : ""}`} placeholder="e.g. Nadia Rahman" autoComplete="name" />
          {err("name")}
        </div>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" value={form.email} onChange={set("email")} className={`input ${errors.email ? "input-error" : ""}`} placeholder="you@company.com" autoComplete="email" />
          {err("email")}
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <PasswordInput id="password" value={form.password} onChange={set("password")} error={errors.password} placeholder="6+ chars, A–Z, symbol" autoComplete="new-password" />
          {err("password")}
        </div>

        <div>
          <label htmlFor="role" className="label">Role <span className="text-ember-600">*</span></label>
          <SelectField id="role" value={form.role} onChange={set("role")} options={ROLES} placeholder="Choose your role" error={errors.role} />
          {err("role")}
        </div>

        <div>
          <label htmlFor="designation" className="label">Designation</label>
          <input id="designation" list="designations" value={form.designation} onChange={set("designation")} className={`input ${errors.designation ? "input-error" : ""}`} placeholder="e.g. Digital Marketer" />
          <datalist id="designations">
            {DESIGNATIONS.map((d) => <option key={d} value={d} />)}
          </datalist>
          {err("designation")}
        </div>

        <div>
          <label htmlFor="bank" className="label">Bank account number</label>
          <input id="bank" inputMode="numeric" value={form.bank_account_no} onChange={(e) => set("bank_account_no")(e.target.value.replace(/\D/g, ""))} className={`input ${errors.bank_account_no ? "input-error" : ""}`} placeholder="Digits only" />
          {err("bank_account_no")}
        </div>

        <div>
          <label htmlFor="salary" className="label">Monthly salary (USD)</label>
          <input id="salary" type="number" min="1" value={form.salary} onChange={set("salary")} className={`input ${errors.salary ? "input-error" : ""}`} placeholder="e.g. 1800" />
          {err("salary")}
        </div>

        <button type="submit" disabled={busy} className="btn-primary sm:col-span-2 py-3">
          {busy && <Spinner className="size-4 !text-white" />} {busy ? "Creating account…" : "Create account"}
        </button>

        <div className="sm:col-span-2 flex items-center gap-3 text-xs font-semibold text-ink-400">
          <span className="h-px flex-1 bg-ink-100" /> OR <span className="h-px flex-1 bg-ink-100" />
        </div>
        <div className="sm:col-span-2">
          <GoogleButton />
          <p className="mt-2 text-center text-xs text-ink-500">Google sign-ups join as employees.</p>
        </div>

        <p className="sm:col-span-2 text-center text-sm text-ink-600">
          Already have an account? <Link to="/login" className="font-bold text-pulse-700 hover:underline">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
