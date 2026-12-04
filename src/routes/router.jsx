import { createBrowserRouter } from "react-router";
import RootLayout from "../layouts/RootLayout";
import MainLayout from "../layouts/MainLayout";
import Home from "../pages/Home";
import Register from "../pages/auth/Register";
import Login from "../pages/auth/Login";
import GuestRoute from "./GuestRoute";
import PrivateRoute from "./PrivateRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import Overview from "../pages/dashboard/Overview";
import RoleRoute from "./RoleRoute";
import WorkSheet from "../pages/dashboard/employee/WorkSheet";
import PaymentHistory from "../pages/dashboard/employee/PaymentHistory";
import EmployeeList from "../pages/dashboard/hr/EmployeeList";
import EmployeeDetails from "../pages/dashboard/hr/EmployeeDetails";
import Progress from "../pages/dashboard/hr/Progress";
import AllEmployeeList from "../pages/dashboard/admin/AllEmployeeList";
import Payroll from "../pages/dashboard/admin/Payroll";
import Messages from "../pages/dashboard/admin/Messages";
import ContactUs from "../pages/ContactUs";
import NotFound from "../pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <NotFound />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { index: true, element: <Home /> },
          { path: "contact-us", element: <ContactUs /> },
          { path: "login", element: <GuestRoute><Login /></GuestRoute> },
          { path: "register", element: <GuestRoute><Register /></GuestRoute> },
        ],
      },
      {
        path: "dashboard",
        element: (
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        ),
        children: [
          { index: true, element: <Overview /> },
          // Employee
          { path: "work-sheet", element: <RoleRoute allow={["employee"]}><WorkSheet /></RoleRoute> },
          { path: "payment-history", element: <RoleRoute allow={["employee"]}><PaymentHistory /></RoleRoute> },
          // HR
          { path: "employee-list", element: <RoleRoute allow={["hr"]}><EmployeeList /></RoleRoute> },
          { path: "details/:id", element: <RoleRoute allow={["hr"]}><EmployeeDetails /></RoleRoute> },
          { path: "progress", element: <RoleRoute allow={["hr"]}><Progress /></RoleRoute> },
          // Admin
          { path: "all-employee-list", element: <RoleRoute allow={["admin"]}><AllEmployeeList /></RoleRoute> },
          { path: "payroll", element: <RoleRoute allow={["admin"]}><Payroll /></RoleRoute> },
          { path: "messages", element: <RoleRoute allow={["admin"]}><Messages /></RoleRoute> },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
