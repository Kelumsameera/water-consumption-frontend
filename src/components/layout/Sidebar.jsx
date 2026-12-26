import { NavLink } from "react-router-dom";
import { LuPanelLeftClose, LuPanelLeftOpen, LuX } from "react-icons/lu";
import { NAV } from "../../config/nav";

export default function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-slate-900 text-slate-300 transition-all duration-200
          ${collapsed ? "lg:w-18" : "lg:w-60"} w-64
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* BRAND */}
        <div className="h-14 flex items-center gap-3 px-4 border-b border-slate-800 shrink-0">
          <img src="/logo.svg" alt="" className="w-8 h-8 shrink-0" />
          <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
            <div className="text-white font-bold leading-tight truncate">Flexicare Lanka</div>
            <div className="text-[0.6875rem] text-slate-400 truncate">Environmental Monitoring</div>
          </div>
          <button className="ml-auto lg:hidden text-xl text-slate-400 hover:text-white" onClick={onClose} aria-label="Close menu">
            <LuX />
          </button>
        </div>

        {/* LINKS */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
          {NAV.map((group, gi) => (
            <div key={gi}>
              {group.section && (
                <div className={`px-3 mb-1 text-[0.625rem] font-semibold uppercase tracking-wider text-slate-500 ${collapsed ? "lg:hidden" : ""}`}>
                  {group.section}
                </div>
              )}
              {gi === NAV.length - 1 && <div className="mx-3 mb-3 border-t border-slate-800" />}
              <ul className="space-y-0.5">
                {group.items.map(item => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition
                        ${collapsed ? "lg:justify-center lg:px-0" : ""}
                        ${isActive ? "bg-blue-600 text-white shadow" : "hover:bg-slate-800 hover:text-white"}`
                      }
                    >
                      <item.icon className="text-lg shrink-0" />
                      <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>{item.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* COLLAPSE */}
        <button
          onClick={onToggle}
          className="hidden lg:flex items-center gap-3 px-5 py-3 border-t border-slate-800 text-sm text-slate-400 hover:text-white"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <LuPanelLeftOpen className="text-lg mx-auto" /> : <><LuPanelLeftClose className="text-lg" /> Collapse</>}
        </button>
      </aside>
    </>
  );
}
