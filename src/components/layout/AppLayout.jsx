import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { findNav } from "../../config/nav";

const KEY = "sidebar-collapsed";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(KEY) === "1");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const nav = findNav(pathname);

  useEffect(() => {
    document.title = `${nav?.label || "Monitoring"} · Flexicare Monitoring`;
  }, [nav]);

  const toggle = () =>
    setCollapsed(c => {
      localStorage.setItem(KEY, c ? "0" : "1");
      return !c;
    });

  return (
    <div className="h-screen flex bg-slate-50 text-slate-800">
      <Sidebar collapsed={collapsed} onToggle={toggle} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title={nav?.label || "Monitoring"} subtitle={nav?.subtitle} onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 min-h-0 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
