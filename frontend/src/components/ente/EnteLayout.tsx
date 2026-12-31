import { useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import Logo from "../brand/Logo";
import Mascot from "../brand/Mascot";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import { auth } from "../../composition";
import { useAuth } from "../../hooks/useStores";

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
    icon: "lucide:settings",
    end: false,
  },
];

function WaitingApproval({
  rejected,
  reason,
}: {
  rejected: boolean;
  reason?: string;
}) {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  return (
    <main className="grid min-h-dvh w-full place-items-center bg-[#f2fbf9] p-6 text-text">
      <div className="flex w-full max-w-lg flex-col items-center gap-5 rounded-[28px] border border-[#e6f0ee] bg-white p-8 text-center shadow-soft sm:p-10">
        <Logo />
        <h1 className="font-title text-2xl font-bold sm:text-3xl">
          {rejected
            ? "Registrazione non approvata"
            : "Account in attesa di approvazione"}
        </h1>
        <p className="text-sm font-semibold leading-relaxed text-text-darker">
          {rejected
            ? `Motivo: ${reason ?? "dati non verificabili"}. Contatta il supporto per maggiori informazioni.`
            : "Stiamo verificando i dati del tuo ente. Riceverai l'accesso completo appena un amministratore avrà approvato la richiesta."}
        </p>
        <Mascot
          variant="occhiali"
          imgClassName="w-28!"
          bubbleClassName="text-sm! whitespace-nowrap px-4! py-2!"
        >
          {rejected ? "Mi dispiace!" : "Ancora un attimo di pazienza!"}
        </Mascot>
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            disabled={checking}
            onClick={async () => {
              setChecking(true);
              try {
                await auth.refreshMe();
              } finally {
                setChecking(false);
              }
            }}
            className="py-2.5! text-sm!"
          >
            {checking ? "Controllo…" : "Controlla di nuovo"}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={async () => {
              await auth.logout();
              navigate("/ente/accedi", { replace: true });
            }}
            className="py-2.5! text-sm!"
          >
            Esci
          </Button>
        </div>
      </div>
    </main>
  );
}

export default function EnteLayout() {
  const navigate = useNavigate();
  const state = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    void auth.refreshMe();
  }, []);

  if (state.status === "loading") {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f2fbf9]">
        <Spinner />
      </div>
    );
  }
  if (state.status === "anonymous") {
    return <Navigate to="/ente/accedi" replace />;
  }

  const user = state.session.user;
  if (user.role === "player") {
    return <Navigate to="/" replace />;
  }
  if (user.role === "ente" && user.ente?.status !== "approved") {
    return (
      <WaitingApproval
        rejected={user.ente?.status === "rejected"}
        reason={user.ente?.rejectionReason}
      />
    );
  }

  async function handleLogout() {
    setMobileMenuOpen(false);
    await auth.logout();
    navigate("/ente/accedi", { replace: true });
  }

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
        <div className="mb-3 rounded-2xl bg-[#f2fbf9] px-3.5 py-2.5 text-xs">
          <p className="truncate font-extrabold text-text">
            {user.ente?.name ?? user.nickname}
          </p>
          <p className="truncate font-semibold text-text-darker">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-text-darker transition-colors hover:bg-[#f2faf8] hover:text-text"
        >
          <Icon icon="lucide:log-out" className="h-5 w-5 shrink-0" />
          <span>Esci</span>
        </button>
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
