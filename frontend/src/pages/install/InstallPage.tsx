import { useEffect, useState, useSyncExternalStore } from "react";
import { useParams } from "react-router";
import { Icon } from "@iconify/react";
import type { EnteLookup } from "@geoheritage/types";
import clouds from "../../../assets/clouds.svg";
import Logo from "../../components/brand/Logo";
import Button from "../../components/ui/Button";
import Mascot from "../../components/brand/Mascot";
import { api } from "../../composition";
import { canPromptInstall, onInstallAvailability, promptInstall } from "../../pwa/installPrompt";
import { isIOS } from "../../pwa/platform";

const Step = ({ n, icon, children }: { n: number; icon: string; children: React.ReactNode }) => (
  <li className="flex items-center gap-3 rounded-2xl bg-white/90 p-3 shadow-soft">
    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary font-title font-bold text-white">{n}</span>
    <span className="flex-1 text-sm font-bold">{children}</span>
    <Icon icon={icon} className="size-6 text-secondary-darker" />
  </li>
);


export default function InstallPage() {
  const { code } = useParams();
  const canInstall = useSyncExternalStore(onInstallAvailability, canPromptInstall);
  const [ente, setEnte] = useState<EnteLookup | null>(null);
  const ios = isIOS();

  // Arrivo da un QR stampato (/join/:code): mostro l'ente per rassicurare il giocatore.
  useEffect(() => {
    if (!code) return;
    api.get<EnteLookup>(`/entes/qr/${encodeURIComponent(code)}`).then(setEnte, () => setEnte(null));
  }, [code]);

  return (
    <main className="relative flex min-h-dvh flex-col gap-4 p-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <img src={clouds} alt="" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-16 -z-10 w-full object-contain" />
      <header className="flex items-center justify-between">
        <Logo />
      </header>
      <Mascot variant="felice" imgClassName="w-40" bubbleClassName="text-balance">
        Mettimi nella schermata Home e partiamo!
      </Mascot>
      <section className="text-center">
        <h1 className="font-title text-3xl">Aggiungi GeoHeritage alla Home</h1>
        <p className="mt-2 text-balance text-sm text-text-darker">
          Si gioca solo dall'app installata: così funziona anche senza rete, salva i progressi e ti avvisa quando arrivi a una tappa.
        </p>
      </section>

      {ente && (
        <div className="flex items-center gap-3 rounded-3xl border-3 border-[#FFC93C] bg-white p-3 shadow-soft">
          <Icon icon="lucide:qr-code" className="size-8 text-secondary-darker" />
          <p className="flex-1 text-sm">
            Hai scansionato il QR di <strong>{ente.name}</strong>. Dopo l'installazione apri l'app e scansionalo di nuovo per registrarti.
          </p>
        </div>
      )}

      {ios ? (
        <ol className="flex flex-col gap-2.5">
          <Step n={1} icon="lucide:share">
            Tocca <b>Condividi</b> nella barra di Safari
          </Step>
          <Step n={2} icon="lucide:square-plus">
            Scegli <b>Aggiungi alla schermata Home</b>
          </Step>
          <Step n={3} icon="lucide:smartphone">
            Apri <b>GeoHeritage</b> dalla Home
          </Step>
        </ol>
      ) : canInstall ? (
        <Button onClick={() => void promptInstall()} className="mt-auto inline-flex items-center justify-center gap-2">
          <Icon icon="lucide:download" className="text-xl" /> Installa l'app
        </Button>
      ) : (
        <ol className="flex flex-col gap-2.5">
          <Step n={1} icon="lucide:more-vertical">
            Apri il menu <b>⋮</b> del browser
          </Step>
          <Step n={2} icon="lucide:square-plus">
            Tocca <b>Installa app</b> o <b>Aggiungi a schermata Home</b>
          </Step>
          <Step n={3} icon="lucide:smartphone">
            Apri <b>GeoHeritage</b> dalla Home
          </Step>
        </ol>
      )}
      <p className="mt-auto rounded-full bg-alert px-4 py-2 text-center text-xs font-bold">
        <Icon icon="at-icons:lock" className="mr-1 inline text-base" />
        Già installata? Aprila dall'icona sulla Home.
      </p>
    </main>
  );
}
