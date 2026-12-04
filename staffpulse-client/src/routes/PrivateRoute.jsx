import { Navigate, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";
import { PageLoader } from "../components/ui/Spinner";

/** Waits for Firebase to restore the session before deciding. */
export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="Checking your session" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
