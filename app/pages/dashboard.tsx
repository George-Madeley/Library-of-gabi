import { DashboardLayout, PageContainer } from "@toolpad/core";
import { Outlet } from "react-router";

export default function Dashboard() {
  return (
    <DashboardLayout sx={{ height: "100dvh" }}>
      <PageContainer>
        <Outlet />
      </PageContainer>
    </DashboardLayout>
  );
}
