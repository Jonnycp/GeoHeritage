import { useEffect, useState } from "react";
import { Link } from "react-router";
import QRCode from "qrcode";
import Logo from "../../components/brand/Logo";
import Mascot from "../../components/brand/Mascot";

/** Desktop: l'app giocatore non è disponibile, si invita a usare il telefono (o l'area enti). */
export default function DesktopNotice() {
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    void QRCode.toDataURL(window.location.origin, { margin: 1, width: 220, color: { dark: "#16384a" } }).then(setQr);
  }, []);
  return (
    <main className="flex min-h-dvh items-center justify-center p-8">
      <div className="flex w-full max-w-3xl flex-col items-center gap-8 rounded-4xl bg-white/80 p-10 shadow-glass md:flex-row">
        <div className="flex flex-1 flex-col gap-4">
          <Logo />
          <h1 className="font-title text-4xl">GeoHeritage si gioca dal telefono</h1>
          <p className="text-text-darker">
            La caccia al tesoro usa GPS, fotocamera e funziona offline: inquadra il QR con lo smartphone, installa l'app e parti all'avventura.
          </p>
          <Mascot imgClassName="w-28" bubbleClassName="text-base!">
            Ci vediamo per strada!
          </Mascot>
          <p className="text-sm text-text-darker">
            Sei un InfoPoint o un ente turistico?{" "}
            <Link to="/ente" className="font-bold text-secondary-darker underline">
              Vai all'area enti
            </Link>
          </p>
        </div>
        {qr && <img src={qr} alt="QR per aprire GeoHeritage sul telefono" className="size-56 rounded-2xl border-4 border-secondary/30 p-2" />}
      </div>
    </main>
  );
}
