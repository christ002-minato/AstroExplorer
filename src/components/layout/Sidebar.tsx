import { NavLink } from "react-router-dom";
import { Telescope, Star, Globe, Orbit, BarChart3, Compass } from "lucide-react";

const links = [
  { to: "/explorer", label: "Explorer", icon: Compass },
  { to: "/stars", label: "Stars", icon: Star },
  { to: "/planets", label: "Exoplanets", icon: Orbit },
  { to: "/galaxies", label: "Galaxies", icon: Globe },
  { to: "/statistics", label: "Statistics", icon: BarChart3 },
];

interface SidebarProps {
  collapsed?: boolean;
}

export default function Sidebar({ collapsed = false }: SidebarProps) {
  return (
    <aside className={`hidden lg:flex flex-col glass border-r border-[#2a3a5c]/50 h-full ${collapsed ? "w-14" : "w-52"} transition-all duration-200 shrink-0`}>
      <div className="flex items-center gap-2 px-4 h-14 border-b border-[#2a3a5c]/50">
        <Telescope size={18} className="text-[#38bdf8] shrink-0" />
        {!collapsed && <span className="font-display font-semibold text-[#e8f0f8] text-sm">AstroExplorer</span>}
      </div>

      <nav className="flex-1 px-2 py-4 flex flex-col gap-0.5">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                isActive
                  ? "text-[#38bdf8] bg-[#38bdf8]/10"
                  : "text-[#8aaad4] hover:text-[#c4d8ef] hover:bg-[#1e2a42]"
              }`
            }
          >
            <Icon size={16} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="px-4 py-3 border-t border-[#2a3a5c]/50">
          <p className="text-[10px] font-mono text-[#3d5278] leading-relaxed">
            DEMO DATA ONLY<br />
            Future: ESA Gaia · NASA · SIMBAD
          </p>
        </div>
      )}
    </aside>
  );
}
