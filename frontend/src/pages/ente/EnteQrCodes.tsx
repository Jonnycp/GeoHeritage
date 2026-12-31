import { useEffect, useRef, useState } from "react";
import type { EnteQrCode, EnteQrStats } from "@geoheritage/types";
import { Icon } from "@iconify/react";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/layout/Modal";
import EnteHeader from "../../components/ente/EnteHeader";
import EnteQrVisual from "../../components/ente/EnteQrVisual";
import { downloadQrAsPng } from "../../components/ente/qrExport";
import { formatNumberIt } from "../../data/ente";
import { enteRepository } from "../../composition";
import { errorMessage } from "../../components/ui/errorMessage";

export default function EnteQrCodes() {
  const [placements, setPlacements] = useState<EnteQrCode[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [stats, setStats] = useState<EnteQrStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const qrSvgRef = useRef<SVGSVGElement | null>(null);

  const activePlacement =
    placements.find((placement) => placement.id === activeId) ?? placements[0];

  useEffect(() => {
    let active = true;
    Promise.all([enteRepository.qrCodes(), enteRepository.qrStats()]).then(
      ([codes, nextStats]) => {
        if (!active) return;
        setPlacements(codes);
        setActiveId(codes.find((code) => code.isPrimary)?.id ?? codes[0]?.id ?? null);
        setStats(nextStats);
      },
      (requestError: unknown) => {
        if (active) setError(errorMessage(requestError));
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const weeklyScans = stats?.last7Days ?? [];
  const totalScans = stats?.totalScans ?? 0;
  const maxBar = Math.max(1, ...weeklyScans.map((bar) => bar.scans));

  async function handleCopy() {
    if (!activePlacement) return;
    try {
      await navigator.clipboard.writeText(activePlacement.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (copyError) {
      setError(errorMessage(copyError));
    }
  }

  function handleDownloadPng() {
    if (!activePlacement) return;
    downloadQrAsPng(
      qrSvgRef.current,
      `geoheritage-${activePlacement.code.toLowerCase()}.png`
    );
  }

  function handleDownloadPdf() {
    window.print();
  }

  async function refreshQrData(preferredId?: string | null) {
    const [codes, nextStats] = await Promise.all([
      enteRepository.qrCodes(),
      enteRepository.qrStats(),
    ]);
    setPlacements(codes);
    setStats(nextStats);
    setActiveId((prev) => {
      const target = preferredId ?? prev;
      if (target && codes.some((code) => code.id === target)) return target;
      return codes.find((code) => code.isPrimary)?.id ?? codes[0]?.id ?? null;
    });
  }

  async function handleSetPrimary(id: string) {
    setError(null);
    try {
      await enteRepository.updateQr(id, { isPrimary: true });
      await refreshQrData(id);
    } catch (updateError) {
      setError(errorMessage(updateError));
    }
  }

  async function handleDeleteCode(id: string) {
    if (!window.confirm("Eliminare definitivamente questo codice QR?")) return;
    setError(null);
    try {
      await enteRepository.deleteQr(id);
      await refreshQrData(null);
    } catch (deleteError) {
      setError(errorMessage(deleteError));
    }
  }

  async function handleCreateCode(e: React.FormEvent) {
    e.preventDefault();
    const title = newTitle.trim();
    const location = newLocation.trim() || "Punto informativo";
    if (!title) return;
    setCreating(true);
    setError(null);
    try {
      const next = await enteRepository.createQr(title, location);
      await refreshQrData(next.id);
      setNewTitle("");
      setNewLocation("");
      setModalOpen(false);
    } catch (createError) {
      setError(errorMessage(createError));
    } finally {
      setCreating(false);
    }
  }

  if (!activePlacement) {
    return (
      <div className="flex flex-col gap-5">
        <EnteHeader
          title="Codici QR dell'ente"
          subtitle="Chi li scansiona entra nel gioco con il tuo ente"
        />
        {error ? (
          <p role="alert" className="rounded-2xl bg-[#feeceb] p-4 font-bold text-[#b42318]">{error}</p>
        ) : (
          <p role="status" className="font-bold text-text-darker">Caricamento codici QR…</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <EnteHeader
        title="Codici QR dell'ente"
        subtitle="Chi li scansiona entra nel gioco con il tuo ente"
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={() => setModalOpen(true)}
            className="w-auto! inline-flex items-center gap-1.5 px-5! py-2.5! text-sm!"
          >
            <Icon icon="lucide:plus" className="h-4 w-4 stroke-[2.5]" />
            Nuovo codice
          </Button>
        }
      />

      {error && (
        <p role="alert" className="rounded-2xl bg-[#feeceb] p-4 text-sm font-bold text-[#b42318]">
          {error}
        </p>
      )}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.02fr_1.18fr]">
        {/* Card sinistra: Codice principale */}
        <section className="flex flex-col items-center rounded-3xl border border-[#e6f0ee] bg-white p-7 shadow-soft">
          <h2 className="font-title text-lg font-bold text-text">
            {activePlacement.isPrimary
              ? "Codice principale"
              : activePlacement.label}
          </h2>

          <div className="mt-5 h-60 w-60 rounded-3xl border-2 border-[#d4e9e4] bg-white p-4">
            <EnteQrVisual
              value={activePlacement.url}
              label={activePlacement.code}
              size={220}
              svgRef={qrSvgRef}
            />
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#dff3ef] px-5 py-2.5 font-title text-sm font-bold tracking-wider text-text transition-colors hover:bg-[#cdeae4]"
          >
            <span>{copied ? "Copiato!" : activePlacement.code}</span>
            <Icon
              icon={copied ? "lucide:check" : "lucide:copy"}
              className="h-4 w-4 text-secondary-darker"
            />
          </button>

          <div className="mt-5 flex w-full max-w-xs flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              variant="primary"
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 py-2.5! text-sm!"
            >
              <Icon icon="lucide:download" className="h-4 w-4" />
              Scarica PNG
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleDownloadPdf}
              className="inline-flex items-center justify-center gap-2 py-2.5! text-sm! text-text!"
            >
              <Icon icon="lucide:download" className="h-4 w-4" />
              Scarica PDF
            </Button>
          </div>
          <div className="mt-3 flex w-full max-w-xs flex-wrap items-center justify-center gap-2">
            {!activePlacement.isPrimary && (
              <button
                type="button"
                onClick={() => void handleSetPrimary(activePlacement.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CDE9E3] px-3 py-1.5 text-xs font-bold text-secondary-darker transition-colors hover:bg-[#eef9f6]"
              >
                <Icon icon="lucide:star" className="h-3.5 w-3.5" />
                Imposta principale
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleDeleteCode(activePlacement.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#feeceb] px-3 py-1.5 text-xs font-bold text-[#d94848] transition-colors hover:bg-[#fcdada]"
            >
              <Icon icon="lucide:trash-2" className="h-3.5 w-3.5" />
              Elimina
            </button>
          </div>
        </section>

        {/* Colonna destra: statistiche + posizionamenti */}
        <div className="flex flex-col gap-5">
          {/* Card: Come va il tuo codice */}
          <section className="rounded-3xl border border-[#e6f0ee] bg-white p-6 shadow-soft">
            <h2 className="mb-4 font-title text-lg font-bold text-text">
              Come va il tuo codice
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#e1f1f4] p-4">
                <p className="font-title text-2xl font-bold text-text">
                  {formatNumberIt(totalScans)}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-text-darker">
                  Scansioni
                </p>
              </div>
              <div className="rounded-2xl bg-[#ffebe0] p-4">
                <p className="font-title text-2xl font-bold text-text">{stats?.newPlayers ?? 0}</p>
                <p className="mt-0.5 text-xs font-semibold text-text-darker">
                  Nuovi giocatori
                </p>
              </div>
              <div className="rounded-2xl bg-[#fff6dc] p-4">
                <p className="font-title text-2xl font-bold text-text">{stats?.today ?? 0}</p>
                <p className="mt-0.5 text-xs font-semibold text-text-darker">
                  Oggi
                </p>
              </div>
            </div>

            {/* Grafico a barre verticali */}
            <div
              className="mt-6 flex h-36 items-end justify-between gap-2.5 px-2"
              role="img"
              aria-label="Scansioni giornaliere dell'ultima settimana"
            >
              {weeklyScans.map((bar, idx) => {
                const heightPct = Math.round((bar.scans / maxBar) * 100);
                const isHovered = hoveredBar === idx;
                return (
                  <div
                    key={bar.day}
                    onMouseEnter={() => setHoveredBar(idx)}
                    onMouseLeave={() => setHoveredBar(null)}
                    className="relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    {isHovered && (
                      <span className="absolute -top-6 rounded-full bg-text px-2 py-0.5 text-[11px] font-bold text-white whitespace-nowrap">
                        {bar.scans} ({bar.day})
                      </span>
                    )}
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-9 rounded-xl transition-all duration-200 ${
                        idx === weeklyScans.length - 1
                          ? "bg-primary hover:bg-primary-darker"
                          : "bg-[#bde4dc] hover:bg-secondary"
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </section>

          {/* Card: Dove l'hai posizionato */}
          <section className="rounded-3xl border border-[#e6f0ee] bg-white p-6 shadow-soft">
            <h2 className="mb-4 font-title text-lg font-bold text-text">
              Dove l&apos;hai posizionato
            </h2>

            <ul className="flex flex-col gap-3">
              {placements.map((item) => {
                const isActive = item.id === activePlacement.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                        isActive
                          ? "border-secondary/40 bg-[#eef9f6]"
                          : "border-transparent bg-[#f4faf9] hover:border-[#d4e9e4]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dff3ef] text-secondary-darker">
                          <Icon icon="lucide:qr-code" className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-extrabold text-text">
                              {item.label}
                            </p>
                            {item.isPrimary && (
                              <span className="shrink-0 rounded-full bg-[#fef4d6] px-2 py-0.5 text-[10px] font-extrabold text-paper-text">
                                Principale
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs font-semibold text-text-darker">
                            {item.placement}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-extrabold text-secondary-darker">
                        {formatNumberIt(item.scans)} scansioni
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      {/* Modal: Nuovo codice QR */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreateCode} className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-xl font-bold text-text">
              Nuovo codice QR
            </h2>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Chiudi"
              className="rounded-full p-1 text-text-darker hover:bg-[#f2fbf9]"
            >
              <Icon icon="lucide:x" className="h-5 w-5" />
            </button>
          </div>

          <Input
            variant="plain"
            id="qr-new-title"
            type="text"
            label="Nome posizionamento"
            placeholder="Es. Totem stazione centrale"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <Input
            variant="plain"
            id="qr-new-location"
            type="text"
            label="Luogo / descrizione"
            placeholder="Es. Atrio arrivi"
            value={newLocation}
            onChange={(e) => setNewLocation(e.target.value)}
          />

          <div className="mt-2 flex gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModalOpen(false)}
              className="py-2.5! text-sm!"
            >
              Annulla
            </Button>
            <Button
              type="submit"
              disabled={!newTitle.trim() || creating}
              className="py-2.5! text-sm!"
            >
              {creating ? "Creazione…" : "Crea codice"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
