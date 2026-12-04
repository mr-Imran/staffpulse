import { Link } from "react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "../ui/Logo";

export default function Footer() {
  return (
    <footer className="bg-ink-900 text-ink-200">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-300">
            Workload, verification and payroll for growing teams. Everyone logs their work, HR sees the whole
            picture, and salaries go out on time.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/" className="hover:text-pulse-300">Home</Link></li>
            <li><Link to="/dashboard" className="hover:text-pulse-300">Dashboard</Link></li>
            <li><Link to="/contact-us" className="hover:text-pulse-300">Contact us</Link></li>
            <li><Link to="/register" className="hover:text-pulse-300">Join the team</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white">For your role</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-300">
            <li>Employees: daily work sheet</li>
            <li>HR: verification and progress</li>
            <li>Admin: payroll and team changes</li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white">Reach us</h3>
          <ul className="mt-4 space-y-3 text-sm text-ink-300">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-pulse-400" />Level 7, 48 Gulshan Avenue, Dhaka 1212</li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-pulse-400" />+880 1700 552 019</li>
            <li className="flex gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-pulse-400" />hello@staffpulse.app</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-x py-5 text-center text-xs text-ink-400">
          © {new Date().getFullYear()} StaffPulse. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
