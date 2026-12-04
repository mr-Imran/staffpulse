import { useQuery } from "@tanstack/react-query";
import useAuth from "./useAuth";
import { secureApi } from "../lib/api";

/** The logged-in user's role from the server: "employee" | "hr" | "admin". */
export default function useRole() {
  const { user, loading } = useAuth();
  const email = user?.email?.toLowerCase();
  const { data, isPending } = useQuery({
    queryKey: ["role", email],
    enabled: !loading && !!email,
    queryFn: async () => (await secureApi.get(`/users/role/${encodeURIComponent(email)}`)).data,
  });
  return { role: data?.role, roleLoading: loading || (!!email && isPending) };
}
