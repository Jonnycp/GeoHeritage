export type SyncItemType = "stage" | "quiz" | "photo";
export type SyncItemStatus = "pending" | "syncing" | "synced";

export interface PendingSyncItem {
  id: string | number;
  type: SyncItemType;
  title: string;
  subtitle: string;
  status?: SyncItemStatus;
}

interface SyncQueueCardProps {
  items: PendingSyncItem[];
  heading?: string;
  emptyMessage?: string;
}

function renderItemIcon(type: SyncItemType) {
  switch (type) {
    case "stage":
      return {
        bgClass: "bg-[#fef4d6] text-[#eab308]",
        svg: (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ),
      };
    case "quiz":
      return {
        bgClass: "bg-[#dcf5f0] text-[#1aa994]",
        svg: (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
            <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
          </svg>
        ),
      };
    case "photo":
      return {
        bgClass: "bg-[#feeee5] text-[#f07c38]",
        svg: (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
            <circle cx="12" cy="13" r="3" />
          </svg>
        ),
      };
  }
}

function renderStatusIcon(status: SyncItemStatus) {
  if (status === "synced") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-label="Sincronizzato"
        className="h-5 w-5 text-[#1f9d73]"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }

  if (status === "syncing") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        aria-label="Invio in corso"
        className="h-5 w-5 animate-spin text-primary"
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="In attesa di invio"
      className="h-5 w-5 text-text/40"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </svg>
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
          className={`inline-flex min-w-[28px] items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white transition-colors ${
            pendingCount > 0 ? "bg-primary" : "bg-[#1aa994]"
          }`}
        >
          {pendingCount}
        </span>
      </div>

      {/* Lista elementi in coda */}
      {items.length > 0 ? (
        <div className="divide-y divide-slate-100">
          {items.map((item) => {
            const { bgClass, svg } = renderItemIcon(item.type);
            const status = item.status ?? "pending";

            return (
              <div
                key={item.id}
                className="flex items-center gap-3.5 px-5 py-3.5"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${bgClass}`}
                >
                  {svg}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-extrabold leading-tight text-text">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-text/55">
                    {item.subtitle}
                  </p>
                </div>

                <div className="shrink-0">{renderStatusIcon(status)}</div>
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