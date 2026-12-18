import { Outlet } from "react-router";
import TabBar from "./TabBar";

export default function AppLayout() {
  return (
    <div className="relative h-dvh">
      <Outlet />
      <TabBar />
    </div>
  );
}
