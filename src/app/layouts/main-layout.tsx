import { Outlet } from "react-router";

export function MainLayout() {
  return (
    <div>
      {/* Navbar / Sidebar */}
      <main>
        <Outlet />
      </main>
    </div>
  );
}
