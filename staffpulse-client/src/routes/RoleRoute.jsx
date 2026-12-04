import { Navigate } from "react-router";
import useRole from "../hooks/useRole";
import { PageLoader } from "../components/ui/Spinner";

/** Renders children only for the listed roles; others go to their dashboard. */
export default function RoleRoute({ allow, children }) {
  const { role, roleLoading } = useRole();
  if (roleLoading) return <PageLoader label="Loading your workspace" />;
  if (!allow.includes(role)) return <Navigate to="/dashboard" replace />;
  return children;
}
