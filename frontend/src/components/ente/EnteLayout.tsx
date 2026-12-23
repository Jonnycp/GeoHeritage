import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import { Icon } from "@iconify/react";
import Logo from "../brand/Logo";
import { enteRepository } from "../../composition";

const NAV_ITEMS = [
  { to: "/ente", label: "Panoramica", icon: "lucide:layout-grid", end: true },
  { to: "/ente/percorsi", label: "Percorsi", icon: "lucide:route", end: false },
  { to: "/ente/qr", label: "Codici QR", icon: "lucide:qr-code", end: false },
  {
    to: "/ente/giocatori",
    label: "Giocatori",
    icon: "lucide:users",
    end: false,
  },
  {
    to: "/ente/impostazioni",
    label: "Impostazioni",
    icon: "lucide:asterisk",
    end: false,
  },
];

export default function EnteLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col px-4 py-6">
      <div className="mb-8 px-2">
        <Logo />
        <span className="ml-12 -mt-1 block text-xs font-bold text-primary">
          Area enti
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5" aria-label="Menu area enti">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition-colors ${
                isActive
                  ? "bg-[#e1f5f1] text-secondary-darker"
                  : "text-text-darker hover:bg-[#f2faf8] hover:text-text"
              }`
            }
          >
            <Icon icon={item.icon} className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 border-t border-[#e8f2ef] pt-4">
        <NavLink
          to="/ente/login"
          onClick={() => {
            setMobileMenuOpen(false);
            void enteRepository
              .logout()
              .catch(() => window.alert("Sessione terminata sul dispositivo."));
          }}
          className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-text-darker transition-colors hover:bg-[#f2faf8] hover:text-text"
        >
          <Icon icon="lucide:log-out" className="h-5 w-5 shrink-0" />
          <span>Esci</span>
        </NavLink>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh w-full bg-[#f2fbf9] text-text">
      {/* Sidebar desktop */}
      <aside className="hidden w-60 shrink-0 border-r border-[#e4f0ed] bg-white lg:sticky lg:top-0 lg:block lg:h-dvh">
        {sidebarContent}
      </aside>

      {/* Drawer mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu di navigazione"
        >
          <div
            className="fixed inset-0 bg-text/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-64 flex-col bg-white shadow-soft">
            <button
              type="button"
              aria-label="Chiudi menu"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#f2fbf9] text-text"
            >
              <Icon icon="lucide:x" className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Contenuto principale */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra mobile compatta */}
        <div className="flex items-center justify-between border-b border-[#e4f0ed] bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            aria-label="Apri menu"
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2fbf9] text-text"
          >
            <Icon icon="lucide:menu" className="h-5 w-5" />
          </button>
          <Logo />
          <div className="h-10 w-10" aria-hidden="true" />
        </div>

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-5 sm:p-7 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
