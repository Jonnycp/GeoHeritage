import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import type { EnteDashboard } from "@geoheritage/types";
import Button from "../../components/ui/Button";
import ProgressBar from "../../components/ui/ProgressBar";
import EnteHeader from "../../components/ente/EnteHeader";
import { ENTE_PROFILE, formatNumberIt } from "../../data/ente";
import { enteRepository } from "../../composition";
import { errorMessage } from "../../components/ui/errorMessage";

function WeeklyLineChart({ data }: { data: EnteDashboard["playsLast7Days"] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const chart = useMemo(() => {
    const width = 560;
    const height = 210;
    const padX = 24;
    const padTop = 20;
    const padBottom = 26;
    const usableW = width - padX * 2;
    const usableH = height - padTop - padBottom;
    const maxVal = Math.max(1, ...data.map((item) => item.plays));

    const points = data.map((item, idx) => {
      const x = padX + (idx / Math.max(data.length - 1, 1)) * usableW;
      const y = padTop + usableH - (item.plays / maxVal) * usableH;
      return { ...item, x, y };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ");

    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padBottom} L ${points[0].x} ${height - padBottom} Z`;

    const gridLines = [0, 0.33, 0.66, 1].map((t) => padTop + usableH * t);

    return { width, height, padBottom, points, linePath, areaPath, gridLines };
  }, [data]);

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-44 w-full overflow-visible"
        role="img"
        aria-label="Andamento giocate negli ultimi 7 giorni"
      >
        <defs>
          <linearGradient id="enteLineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22b8a5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#22b8a5" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {chart.gridLines.map((y, idx) => (
          <line
            key={idx}
            x1="0"
            x2={chart.width}
            y1={y}
            y2={y}
            stroke="#e8f1ef"
            strokeWidth="1.5"
          />
        ))}

        <path d={chart.areaPath} fill="url(#enteLineFill)" />
        <path
          d={chart.linePath}
          fill="none"
          stroke="#22b8a5"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {chart.points.map((p, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={p.day}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 7 : 5.5}
                fill="#ffffff"
                stroke="#22b8a5"
                strokeWidth="3"
              />
              {isHovered && (
                <g transform={`translate(${p.x}, ${p.y - 26})`}>
                  <rect
                    x="-28"
                    y="-14"
                    width="56"
                    height="22"
                    rx="11"
                    fill="#16384a"
                  />
                  <text
                    x="0"
                    y="1"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="700"
                  >
                    {p.plays} gioc.
                  </text>
                </g>
              )}
              <text
                x={p.x}
                y={chart.height - 4}
                textAnchor="middle"
                fill="#5c7c8a"
                fontSize="12"
                fontWeight="600"
              >
                {p.day}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function EnteOverview() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<EnteDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    enteRepository.dashboard().then(
      (data) => {
        if (active) setDashboard(data);
      },
      (requestError: unknown) => {
        if (active) setError(errorMessage(requestError));
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const kpis = dashboard
    ? [
        {
          id: "players",
          label: "Giocatori oggi",
          value: formatNumberIt(dashboard.playersToday),
          badge: `${dashboard.playersTodayDelta > 0 ? "+" : ""}${dashboard.playersTodayDelta}%`,
          icon: "lucide:users",
          iconBg: "bg-[#e1f5f1]",
          iconColor: "text-secondary-darker",
          badgeBg: "bg-[#e1f7e4]",
          badgeColor: "text-[#248a4d]",
        },
        {
          id: "completed",
          label: "Percorsi completati",
          value: formatNumberIt(dashboard.routesCompleted),
          badge: `${dashboard.routesCompletedDelta > 0 ? "+" : ""}${dashboard.routesCompletedDelta}%`,
          icon: "lucide:flag",
          iconBg: "bg-[#ffe9dc]",
          iconColor: "text-primary-darker",
          badgeBg: "bg-[#e1f7e4]",
          badgeColor: "text-[#248a4d]",
        },
        {
          id: "points",
          label: "Punti medi",
          value: formatNumberIt(dashboard.avgPoints),
          badge: `${dashboard.avgPointsDelta > 0 ? "+" : ""}${dashboard.avgPointsDelta}%`,
          icon: "lucide:star",
          iconBg: "bg-[#fff3cf]",
          iconColor: "text-[#c79500]",
          badgeBg: "bg-[#e1f7e4]",
          badgeColor: "text-[#248a4d]",
        },
        {
          id: "rating",
          label: "Valutazione",
          value: dashboard.rating.toFixed(1).replace(".", ","),
          badge: `${dashboard.ratingsCount} voti`,
          icon: "lucide:star",
          iconBg: "bg-[#ffe6e6]",
          iconColor: "text-[#d9534f]",
          badgeBg: "bg-[#e1f5f1]",
          badgeColor: "text-secondary-darker",
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <EnteHeader
        title={`Ciao ${ENTE_PROFILE.shortName}!`}
        subtitle={`Ecco come sta andando oggi a ${ENTE_PROFILE.area}`}
        actions={
          <Button
            type="button"
            variant="primary"
            onClick={() => navigate("/ente/percorsi/nuovo")}
            className="w-auto! inline-flex items-center gap-1.5 px-5! py-2.5! text-sm!"
          >
            <Icon icon="lucide:plus" className="h-4 w-4 stroke-[2.5]" />
            Nuovo percorso
          </Button>
        }
      />

      {error && (
        <p role="alert" className="rounded-2xl bg-[#feeceb] p-4 text-sm font-bold text-[#b42318]">
          {error}
        </p>
      )}
      {!dashboard && !error && (
        <p role="status" className="text-sm font-bold text-text-darker">
          Caricamento panoramica…
        </p>
      )}

      {/* Riga KPI */}
      <section
        aria-label="Indicatori principali"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpis.map((kpi) => (
          <article
            key={kpi.id}
            className="rounded-3xl border border-[#e6f0ee] bg-white p-4 shadow-soft"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${kpi.iconBg} ${kpi.iconColor}`}
              >
                <Icon icon={kpi.icon} className="h-5 w-5" />
              </div>
              <span className="text-sm font-semibold text-text-darker">
                {kpi.label}
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-title text-3xl font-bold text-text">
                {kpi.value}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${kpi.badgeBg} ${kpi.badgeColor}`}
              >
                {kpi.badge}
              </span>
            </div>
          </article>
        ))}
      </section>

      {/* Riga grafico + classifica */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.8fr_1fr]">
        <article className="rounded-3xl border border-[#e6f0ee] bg-white p-5 shadow-soft">
          <h2 className="mb-3 font-title text-lg font-bold text-text">
            Giocate negli ultimi 7 giorni
          </h2>
          {dashboard && <WeeklyLineChart data={dashboard.playsLast7Days} />}
        </article>

        <article className="rounded-3xl border border-[#e6f0ee] bg-white p-5 shadow-soft">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-title text-lg font-bold text-text">
              Classifica
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffe8e8] px-3 py-1 text-xs font-extrabold text-[#d64545]">
              <span className="h-2 w-2 rounded-full bg-[#d64545] animate-pulse" />
              In diretta
            </span>
          </div>

          <ul className="flex flex-col gap-2">
            {(dashboard?.leaderboard ?? []).map((player, index) => (
              <li
                key={`${player.nickname}-${index}`}
                className={`flex items-center justify-between rounded-2xl px-3 py-2 ${
                  index === 0
                    ? "border border-[#f5dfa1] bg-[#fff5d6]"
                    : "bg-[#f5faf9]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-4 text-sm font-extrabold text-text-darker">
                    {index + 1}
                  </span>
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary font-title text-xs font-bold text-white"
                  >
                    {player.nickname.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-sm font-bold text-text">
                    {player.nickname}
                  </span>
                </div>
                <span className="text-sm font-extrabold text-text">
                  {formatNumberIt(player.points)} pt
                </span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* Tabella I tuoi percorsi */}
      <section className="rounded-3xl border border-[#e6f0ee] bg-white p-5 shadow-soft">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-title text-lg font-bold text-text">
            I tuoi percorsi
          </h2>
          <Link
            to="/ente/percorsi"
            className="text-sm font-extrabold text-primary-darker hover:underline"
          >
            Vedi tutti
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-[#edf4f2] text-xs font-bold text-text-darker">
                <th className="pb-2.5 font-bold">Percorso</th>
                <th className="pb-2.5 font-bold">Stato</th>
                <th className="pb-2.5 font-bold">Giocate</th>
                <th className="pb-2.5 font-bold">Completamento</th>
                <th className="pb-2.5 font-bold">Valutazione</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f6f4]">
              {(dashboard?.routes ?? []).map((route) => (
                <tr
                  key={route.id}
                  onClick={() => navigate(`/ente/percorsi/${route.id}`)}
                  className="cursor-pointer transition-colors hover:bg-[#f7fbfa]"
                >
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f5ebd2] text-[#c49746]">
                        <Icon icon="lucide:package" className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-extrabold text-text">
                        {route.title}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${
                        route.status === "published"
                          ? "bg-[#e1f7e4] text-[#248a4d]"
                          : "bg-alert text-[#a57b00]"
                      }`}
                    >
                      {route.status === "published" ? "Pubblicato" : "Bozza"}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-sm font-extrabold text-text">
                    {formatNumberIt(route.plays)}
                  </td>
                  <td className="py-2.5 pr-4">
                    <div className="flex max-w-[160px] items-center gap-3">
                      <ProgressBar
                        progress={route.completionRate}
                        className="h-2.5 flex-1"
                      />
                      <span className="text-xs font-extrabold text-text-darker">
                        {route.completionRate}%
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 text-sm font-extrabold text-text">
                    {route.rating !== null
                      ? route.rating.toFixed(1).replace(".", ",")
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
