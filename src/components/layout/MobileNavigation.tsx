import { NavLink } from "react-router-dom";
import { Star, Globe, Orbit, BarChart3, Compass, Sun, Image } from "lucide-react";

const links = [
  { to: "/solar-system", label: "Soleil",    icon: Sun },
  { to: "/explorer",     label: "Explorer",  icon: Compass },
  { to: "/stars",        label: "Étoiles",   icon: Star },
  { to: "/galaxies",     label: "Galaxies",  icon: Globe },
  { to: "/gallery",      label: "Galerie",   icon: Image },
];

export default function MobileNavigation() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass-heavy border-t border-[#243350]/50">
      <div className="flex">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] font-mono transition-colors ${
                isActive ? "text-[#38bdf8]" : "text-[#5474a4]"
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
