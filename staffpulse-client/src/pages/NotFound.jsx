import { Link, useRouteError, isRouteErrorResponse } from "react-router";
import { ArrowLeft } from "lucide-react";
import Logo from "../components/ui/Logo";

/** Used for unknown URLs and as the router's error screen. */
export default function NotFound() {
  const error = useRouteError();
  const is404 = !error || (isRouteErrorResponse(error) && error.status === 404);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center">
      <Logo />
      <svg viewBox="0 0 320 80" className="mt-10 w-72 max-w-full" aria-hidden="true">
        <path d="M0 40h90l14-26 20 52 18-34 12 8h166" fill="none" stroke="#c6d2de" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M0 40h90l14-26 20 52 18-34 12 8" fill="none" stroke="#14a491" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p className="mt-6 text-sm font-bold tracking-widest text-pulse-600 uppercase">{is404 ? "Error 404" : "Something broke"}</p>
      <h1 className="mt-2 text-3xl font-extrabold text-ink-900 sm:text-4xl">{is404 ? "We lost the pulse on this page" : "This page hit an unexpected error"}</h1>
      <p className="mt-3 max-w-md text-ink-500">
        {is404 ? "The link may be broken, or the page may have moved." : "Please go back and try again. If it keeps happening, let us know through Contact us."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary"><ArrowLeft className="size-4" /> Back to home</Link>
        <Link to="/dashboard" className="btn-outline">Go to dashboard</Link>
      </div>
    </div>
  );
}
