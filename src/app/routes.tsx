import DashboardIcon from "@mui/icons-material/Dashboard";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { Navigation } from "@toolpad/core/AppProvider";

export const navigation: Navigation = [
  {
    kind: "header",
    title: "Contents",
  },
  {
    segment: "",
    title: "Dashboard",
    icon: <DashboardIcon />,
  },
  {
    segment: "library",
    title: "Library",
    icon: <MenuBookIcon />,
  },
];
