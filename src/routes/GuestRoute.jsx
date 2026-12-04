import { Navigate } from "react-router";
import useAuth from "../hooks/useAuth";
import { PageLoader } from "../components/ui/Spinner";

/** Login and Register are for visitors; logged-in users go to the dashboard. */
export default function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}
