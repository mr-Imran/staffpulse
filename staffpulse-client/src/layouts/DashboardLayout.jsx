import { Suspense, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { Dialog, DialogPanel, DialogBackdrop } from "@headlessui/react";
import {
  BarChart3, Banknote, ClipboardList, Home, LayoutDashboard, LogOut, Mail, Menu, Users, Wallet, X, UserCog,
} from "lucide-react";
import toast from "react-hot-toast";
import Logo from "../components/ui/Logo";
import Avatar from "../components/shared/Avatar";
import useAuth from "../hooks/useAuth";
import useRole from "../hooks/useRole";
import { PageLoader } from "../components/ui/Spinner";

export const NAV = {
  employee: [
    { to: "/dashboard/work-sheet", label: "Work sheet", icon: ClipboardList },
    { to: "/dashboard/payment-history", label: "Payment history", icon: Wallet },
  ],
  hr: [
    { to: "/dashboard/employee-list", label: "Employee list", icon: Users },
    { to: "/dashboard/progress", label: "Progress", icon: BarChart3 },
  ],
  admin: [
    { to: "/dashboard/all-employee-list", label: "All employees", icon: UserCog },
    { to: "/dashboard/payroll", label: "Payroll", icon: Banknote },
    { to: "/dashboard/messages", label: "Messages", icon: Mail },
  ],
};

const ROLE_LABEL = { employee: "Employee", hr: "HR Executive", admin: "Admin" };

function SidebarContent({ role, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const item = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      isActive ? "bg-pulse-500/15 text-pulse-200" : "text-ink-300 hover:bg-white/5 hover:text-white"
    }`;

  const handleLogout = async () => {
    await logout();
    toast.success("You've been logged out.");
    navigate("/");
  };

  return (
    <div className="flex h-full flex-col bg-ink-900 px-4 py-5">
      <Logo light className="px-2" />

      <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
        <Avatar src={user?.photoURL} name={user?.displayName || user?.email} className="size-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">{user?.displayName || "Team member"}</p>
          <p className="text-xs font-semibold text-pulse-300">{ROLE_LABEL[role] || "…"}</p>
        </div>
      </div>

      <nav className="mt-6 flex-1 space-y-1" onClick={onNavigate}>
        <NavLink to="/dashboard" end className={item}>
          <LayoutDashboard className="size-[18px]" /> Overview
        </NavLink>
        {(NAV[role] || []).map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={item}>
            <Icon className="size-[18px]" /> {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/10 pt-4" onClick={onNavigate}>
        <NavLink to="/" className={item}>
          <Home className="size-[18px]" /> Back to site
        </NavLink>
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ember-400 hover:bg-white/5">
          <LogOut className="size-[18px]" /> Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { role, roleLoading } = useRole();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent role={role} />
      </aside>

      {/* Mobile and tablet top bar + drawer */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink-100 bg-white/95 px-4 backdrop-blur lg:hidden">
        <Logo />
        <button onClick={() => setOpen(true)} className="btn-ghost p-2" aria-label="Open dashboard menu">
          <Menu className="size-5" />
        </button>
      </header>
      <Dialog open={open} onClose={setOpen} className="relative z-50 lg:hidden">
        <DialogBackdrop transition className="fixed inset-0 bg-ink-950/60 transition duration-200 data-closed:opacity-0" />
        <DialogPanel transition className="fixed inset-y-0 left-0 w-72 max-w-[85vw] transition duration-200 data-closed:-translate-x-full">
          <button onClick={() => setOpen(false)} className="absolute top-4 -right-12 grid size-9 place-items-center rounded-full bg-white text-ink-700" aria-label="Close menu">
            <X className="size-5" />
          </button>
          <SidebarContent role={role} onNavigate={() => setOpen(false)} />
        </DialogPanel>
      </Dialog>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {roleLoading ? (
            <PageLoader label="Loading your workspace" />
          ) : (
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          )}
        </div>
      </main>
    </div>
  );
}
