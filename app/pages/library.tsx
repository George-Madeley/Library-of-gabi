import { DashboardLayout } from "@toolpad/core";
import { Outlet } from "react-router";

export default function Layout() {
  return (
    <DashboardLayout sx={{ height: "100dvh" }}>
      <Outlet />
    </DashboardLayout>
  );
}
