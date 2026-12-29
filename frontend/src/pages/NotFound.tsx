import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import Button from "../components/ui/Button";
import Mascot from "../components/brand/Mascot";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 p-6 text-center">
      <div className="relative">
        <p className="font-title text-[120px] font-bold leading-none text-white drop-shadow-[0_6px_0_rgb(22_56_74/0.15)]">404</p>
        <Icon icon="gis:pirate-map" className="absolute -right-6 -top-2 size-14 rotate-12 text-primary" />
      </div>
      <h1 className="font-title text-3xl">Ti sei perso, esploratore?</h1>
      <p className="max-w-sm text-balance text-sm text-text-darker">Questa strada non porta a nessun tesoro. Torniamo sulla mappa!</p>
      <Mascot imgClassName="w-32" bubbleClassName="text-base!">
        Nemmeno io trovo questa pagina!
      </Mascot>
      <Button className="max-w-xs" onClick={() => navigate("/", { replace: true })}>
        Torna alla mappa
      </Button>
    </main>
  );
}
