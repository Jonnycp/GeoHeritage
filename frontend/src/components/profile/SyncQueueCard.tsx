import { Icon } from "@iconify/react";
import type { OutboxItem, OutboxStatus } from "@geoheritage/types";

interface SyncQueueCardProps {
  items: OutboxItem[];
  heading?: string;
  emptyMessage?: string;
}

function renderItemBadge(kind: OutboxItem["ui"]["kind"]) {
  switch (kind) {
    case "stage":
      return {
        bgClass: "bg-[#fef4d6] text-[#eab308]",
        icon: <Icon icon="lucide:star" className="h-5 w-5 stroke-2" />,
      };
    case "quiz":
      return {
        bgClass: "bg-secondary/15 text-secondary",
        icon: <Icon icon="lucide:zap" className="h-5 w-5 fill-current" />,
      };
    case "photo":
      return {
        bgClass: "bg-primary/15 text-primary",
        icon: <Icon icon="lucide:camera" className="h-5 w-5 stroke-2" />,
      };
    case "route":
      return {
        bgClass: "bg-secondary/15 text-secondary-darker",
        icon: <Icon icon="lucide:route" className="h-5 w-5 stroke-2" />,
      };
  }
}

function renderStatusIcon(status: OutboxStatus) {
  if (status === "synced") {
    return (
      <Icon
        icon="lucide:check"
        aria-label="Sincronizzato"
        className="h-5 w-5 stroke-[2.6] text-secondary-darker"
      />
    );
  }
  if (status === "syncing") {
    return (
      <Icon
        icon="lucide:loader-2"
        aria-label="Invio in corso"
        className="h-5 w-5 animate-spin stroke-[2.4] text-primary"
      />
    );
  }
  if (status === "rejected") {
    return (
      <Icon
        icon="lucide:alert-circle"
        aria-label="Rifiutato dal server"
        className="h-5 w-5 stroke-[2.2] text-[#e5484d]"
      />
    );
  }
  return (
    <Icon
      icon="lucide:clock"
      aria-label="In attesa di invio"
      className="h-5 w-5 stroke-2 text-text/40"
    />
  );
}

export default function SyncQueueCard({
  items,
  heading = "In attesa di invio",
  emptyMessage = "Tutti i tuoi progressi sono già al sicuro online!",
}: SyncQueueCardProps) {
  const pendingCount = items.filter((item) => item.status !== "synced").length;

  return (
    <section className="overflow-hidden rounded-[26px] bg-white shadow-soft">
      {/* Intestazione card con badge contatore */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-base font-extrabold text-text">{heading}</h2>

        <span
          className={`inline-flex min-w-7 items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white transition-colors ${
            pendingCount > 0 ? "bg-primary" : "bg-secondary"
          }`}
        >
          {pendingCount}
        </span>
      </div>

      {/* Lista elementi in coda */}
      {items.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {items.map((item) => {
            const { bgClass, icon } = renderItemBadge(item.ui.kind);

            return (
              <div
                key={item.id}
                className="flex items-center gap-3.5 px-5 py-3.5"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${bgClass}`}
                >
                  {icon}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-extrabold leading-tight text-text">
                    {item.ui.title}
                  </p>
                  <p
                    className={`mt-0.5 truncate text-xs font-semibold ${
                      item.status === "rejected" ? "text-[#e5484d]" : "text-text/55"
                    }`}
                  >
                    {item.status === "rejected"
                      ? (item.error ?? "Evento rifiutato dal server")
                      : item.ui.subtitle}
                  </p>
                </div>

                <div className="shrink-0">{renderStatusIcon(item.status)}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="px-5 py-6 text-center text-sm font-semibold text-text/60">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}
