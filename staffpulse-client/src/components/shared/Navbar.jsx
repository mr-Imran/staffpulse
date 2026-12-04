import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { LayoutDashboard, LogOut, Menu as MenuIcon, X } from "lucide-react";
import toast from "react-hot-toast";
import Logo from "../ui/Logo";
import Avatar from "./Avatar";
import useAuth from "../../hooks/useAuth";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/contact-us", label: "Contact us" },
];

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${
    isActive ? "bg-pulse-50 text-pulse-700" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success("You've been logged out.");
    navigate("/");
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur transition ${
        scrolled ? "border-ink-100 shadow-sm" : "border-transparent"
      }`}
    >
      <nav className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <Menu as="div" className="relative">
              <MenuButton className="rounded-full ring-2 ring-pulse-200 ring-offset-2 transition hover:ring-pulse-400 focus-visible:outline-none focus-visible:ring-pulse-500">
                <Avatar src={user.photoURL} name={user.displayName || user.email} className="size-9" />
                <span className="sr-only">Open account menu</span>
              </MenuButton>
              <MenuItems
                anchor="bottom end"
                transition
                className="z-50 mt-2 w-64 origin-top-right rounded-2xl border border-ink-100 bg-white p-2 shadow-xl transition duration-150 data-closed:scale-95 data-closed:opacity-0"
              >
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-bold text-ink-900">{user.displayName || "Team member"}</p>
                  <p className="truncate text-xs text-ink-500">{user.email}</p>
                </div>
                <div className="my-1 h-px bg-ink-100" />
                <MenuItem>
                  <Link to="/dashboard" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 data-focus:bg-ink-50">
                    <LayoutDashboard className="size-4" /> Dashboard
                  </Link>
                </MenuItem>
                <MenuItem>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ember-600 data-focus:bg-ember-400/10">
                    <LogOut className="size-4" /> Logout
                  </button>
                </MenuItem>
              </MenuItems>
            </Menu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </div>
          )}

          <button
            onClick={() => setOpen((v) => !v)}
            className="btn-ghost p-2 md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-ink-100 bg-white md:hidden">
          <div className="container-x flex flex-col gap-1 py-3">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            {!user && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-outline" onClick={() => setOpen(false)}>Login</Link>
                <Link to="/register" className="btn-primary" onClick={() => setOpen(false)}>Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
