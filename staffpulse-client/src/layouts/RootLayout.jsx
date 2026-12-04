import { Outlet } from "react-router";
import AuthInterceptor from "../components/shared/AuthInterceptor";
import ScrollToTop from "../components/shared/ScrollToTop";

export default function RootLayout() {
  return (
    <>
      <AuthInterceptor />
      <ScrollToTop />
      <Outlet />
    </>
  );
}
