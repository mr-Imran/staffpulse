import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { publicApi } from "../lib/api";
import { getErrorMessage } from "../lib/errors";
import { isEmail } from "../lib/validators";
import useAuth from "../hooks/useAuth";
import Spinner from "../components/ui/Spinner";

const details = [
  { icon: MapPin, label: "Office", value: "Level 7, 48 Gulshan Avenue, Gulshan 1, Dhaka 1212, Bangladesh" },
  { icon: Phone, label: "Phone", value: "+880 1700 552 019" },
  { icon: Mail, label: "Email", value: "hello@staffpulse.app" },
  { icon: Clock, label: "Hours", value: "Sunday to Thursday, 9:00 am – 6:00 pm" },
];

export default function ContactUs() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});

  const send = useMutation({
    mutationFn: async (body) => (await publicApi.post("/messages", body)).data,
    onSuccess: () => {
      setMessage("");
      Swal.fire({ icon: "success", title: "Message sent", text: "Thanks for reaching out. We'll reply within one working day.", confirmButtonColor: "#0d8376" });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = {};
    if (!isEmail(email)) found.email = "Please enter a valid email address.";
    if (message.trim().length < 10) found.message = "Please write at least 10 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;
    send.mutate({ name: name.trim(), email: email.trim(), message: message.trim() });
  };

  return (
    <>
      <section className="bg-ink-900 py-16 text-center lg:py-20">
        <div className="container-x">
          <p className="eyebrow !text-pulse-300">Contact us</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">We'd like to hear from you</h1>
          <p className="mx-auto mt-4 max-w-xl text-ink-200">Questions about StaffPulse, feedback on your experience, or a team you'd like to bring on board. Send a note.</p>
        </div>
      </section>

      <section className="container-x -mt-10 grid gap-6 pb-20 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="card p-6 sm:p-8">
          <h2 className="text-lg font-bold text-ink-900">Our office</h2>
          <ul className="mt-6 space-y-5">
            {details.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-pulse-50 text-pulse-700"><Icon className="size-5" /></span>
                <div>
                  <p className="text-xs font-bold tracking-wide text-ink-400 uppercase">{label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-ink-800">{value}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 overflow-hidden rounded-2xl border border-ink-100">
            <iframe
              title="StaffPulse office on the map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=90.4065%2C23.7740%2C90.4245%2C23.7860&layer=mapnik&marker=23.7800%2C90.4155"
              className="h-56 w-full"
              loading="lazy"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="card space-y-4 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-ink-900">Send us a message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="label">Name <span className="font-normal text-ink-400">(optional)</span></label>
              <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Your name" autoComplete="name" />
            </div>
            <div>
              <label htmlFor="c-email" className="label">Email</label>
              <input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`input ${errors.email ? "input-error" : ""}`} placeholder="you@company.com" autoComplete="email" />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>
          </div>
          <div>
            <label htmlFor="c-message" className="label">Message</label>
            <textarea id="c-message" rows={7} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} className={`input resize-y ${errors.message ? "input-error" : ""}`} placeholder="How can we help?" />
            <div className="flex justify-between">
              {errors.message ? <p className="field-error">{errors.message}</p> : <span />}
              <p className="mt-1.5 text-xs text-ink-400">{message.length}/2000</p>
            </div>
          </div>
          <button type="submit" disabled={send.isPending} className="btn-primary w-full py-3 sm:w-auto">
            {send.isPending ? <Spinner className="size-4 !text-white" /> : <Send className="size-4" />} Send message
          </button>
        </form>
      </section>
    </>
  );
}
