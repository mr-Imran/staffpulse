import { useEffect } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { secureApi } from "../../lib/api";
import useAuth from "../../hooks/useAuth";

/**
 * Logs the user out when the API answers 401 (bad/expired token) or
 * 403 (wrong role or fired), and sends them to the login page.
 */
export default function AuthInterceptor() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const id = secureApi.interceptors.response.use(
      (res) => res,
      async (err) => {
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          await logout();
          toast.error(status === 401 ? "Your session has expired. Please log in again." : "You don't have access to that. Please log in again.", { id: "auth-error" });
          navigate("/login", { replace: true });
        }
        return Promise.reject(err);
      }
    );
    return () => secureApi.interceptors.response.eject(id);
  }, [logout, navigate]);

  return null;
}
