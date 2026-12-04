import { Navigate, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";
import { PageLoader } from "../components/ui/Spinner";

/** Login and Register are for visitors; logged-in users go where they were headed. */
export default function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to={location.state?.from || "/dashboard"} replace />;
  return children;
}
