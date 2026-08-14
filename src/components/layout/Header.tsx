import { Link, useLocation } from "react-router-dom";
import { Telescope, Menu, X } from "lucide-react";
import { useState } from "react";

const NAV_LINKS = [
  { to: "/",            label: "Accueil" },
  { to: "/solar-system", label: "☀️ Système Solaire" },
  { to: "/explorer",    label: "Explorer" },
  { to: "/stars",       label: "Étoiles" },
  { to: "/planets",     label: "Exoplanètes" },
  { to: "/galaxies",    label: "Galaxies" },
  { to: "/gallery",     label: "Galerie" },
  { to: "/statistics",  label: "Statistiques" },
];

export default function Header() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="glass-heavy sticky top-0 z-40 border-b border-[#243350]/50">
      <div className="flex items-center justify-between px-4 h-14 max-w-screen-2xl mx-auto">
        <Link
          to="/"
          className="flex items-center gap-2 text-[#e6f0fa] font-display font-semibold text-lg select-none shrink-0"
        >
          <Telescope size={20} className="text-[#38bdf8]" style={{ filter: "drop-shadow(0 0 6px rgba(56,189,248,0.5))" }} />
          <span className="text-glow-blue">AstroExplorer</span>
        </Link>

        {/* Desktop nav — scrollable on mid-sizes */}
        <nav className="hidden md:flex items-center gap-0.5 overflow-x-auto">
          {NAV_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-1.5 rounded text-sm whitespace-nowrap transition-colors ${
                  active
                    ? "text-[#38bdf8] bg-[#38bdf8]/10"
                    : "text-[#84a8d8] hover:text-[#c0d6f0] hover:bg-[#182236]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono text-[#5474a4] bg-[#182236] px-2 py-1 rounded border border-[#243350]">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
            MOCK DATA
          </span>
          <button
            className="md:hidden text-[#84a8d8] p-1"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#243350]/50 px-4 py-3 flex flex-col gap-1 glass-heavy">
          {NAV_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded text-sm transition-colors ${
                  active ? "text-[#38bdf8] bg-[#38bdf8]/10" : "text-[#84a8d8] hover:text-[#c0d6f0]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
