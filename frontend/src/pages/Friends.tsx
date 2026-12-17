import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import PageHeader from "../components/ui/PageHeader";
import CircleIconButton from "../components/ui/CircleIconButton";
import FriendCard, { type FriendItem } from "../components/ui/FriendCard";

export interface FriendRequestItem {
  id: string | number;
  name: string;
  nickname: string;
  avatarColor: string;
  points: number;
  sentAtLabel: string;
}

export interface FriendsPageProps {
  initialFriends?: FriendItem[];
  initialRequests?: FriendRequestItem[];
  inviteUrl?: string;
  onAcceptRequest?: (id: string | number) => void;
  onDeclineRequest?: (id: string | number) => void;
  onSelectFriend?: (friend: FriendItem) => void;
}

const MOCK_FRIENDS: FriendItem[] = [
  {
    id: 1,
    name: "Giulia",
    nickname: "giulia_bari",
    avatarColor: "#f06565",
    isPlaying: true,
    currentRouteName: "Il borgo murattiano",
    points: 1105,
  },
  {
    id: 2,
    name: "Sofia",
    nickname: "sofi_tavola",
    avatarColor: "#26b59f",
    isPlaying: true,
    currentRouteName: "Bari a tavola",
    points: 1240,
  },
  {
    id: 3,
    name: "Marco",
    nickname: "marco99",
    avatarColor: "#214459",
    isPlaying: false,
    lastSeenLabel: "Ieri",
    points: 610,
  },
  {
    id: 4,
    name: "Davide",
    nickname: "dave_exp",
    avatarColor: "#8b72e8",
    isPlaying: false,
    lastSeenLabel: "3 giorni fa",
    points: 980,
  },
  {
    id: 5,
    name: "Elena",
    nickname: "elena_geo",
    avatarColor: "#f38b47",
    isPlaying: false,
    lastSeenLabel: "1 settimana fa",
    points: 820,
  },
];

const MOCK_REQUESTS: FriendRequestItem[] = [
  {
    id: 101,
    name: "Daniele",
    nickname: "dani_petti",
    avatarColor: "#26b59f",
    points: 740,
    sentAtLabel: "2 ore fa",
  },
  {
    id: 102,
    name: "Federica",
    nickname: "fede_mk",
    avatarColor: "#f06565",
    points: 490,
    sentAtLabel: "Ieri",
  },
];

export default function Friends({
  initialFriends = MOCK_FRIENDS,
  initialRequests = MOCK_REQUESTS,
  inviteUrl = window.location.origin,
  onAcceptRequest,
  onDeclineRequest,
  onSelectFriend,
}: FriendsPageProps) {
  const navigate = useNavigate();

  const [friends, setFriends] = useState<FriendItem[]>(initialFriends);
  const [requests, setRequests] = useState<FriendRequestItem[]>(initialRequests);
  const [activeTab, setActiveTab] = useState<"friends" | "requests">("friends");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2400);
  }

  async function handleShareInvite() {
    const shareData = {
      title: "Unisciti a me su Passepartout!",
      text: "Vieni a giocare ai percorsi con me: il primo che arriva guadagna il bonus!",
      url: inviteUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(inviteUrl);
        showToast("Link di invito copiato negli appunti!");
      } else {
        showToast("Condividi questo link con i tuoi amici!");
      }
    } catch {
      // L'utente ha chiuso la schermata di condivisione nativa
    }
  }

  function handleAccept(req: FriendRequestItem) {
    onAcceptRequest?.(req.id);
    setRequests((prev) => prev.filter((item) => item.id !== req.id));
    setFriends((prev) => [
      {
        id: req.id,
        name: req.name,
        nickname: req.nickname,
        avatarColor: req.avatarColor,
        isPlaying: false,
        lastSeenLabel: "Appena aggiunto",
        points: req.points,
      },
      ...prev,
    ]);
    showToast(`${req.name} è ora tra i tuoi amici!`);
  }

  function handleDecline(req: FriendRequestItem) {
    onDeclineRequest?.(req.id);
    setRequests((prev) => prev.filter((item) => item.id !== req.id));
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFriends = useMemo(() => {
    if (!normalizedQuery) return friends;
    return friends.filter(
      (f) =>
        f.name.toLowerCase().includes(normalizedQuery) ||
        f.nickname.toLowerCase().includes(normalizedQuery)
    );
  }, [friends, normalizedQuery]);

  const filteredRequests = useMemo(() => {
    if (!normalizedQuery) return requests;
    return requests.filter(
      (r) =>
        r.name.toLowerCase().includes(normalizedQuery) ||
        r.nickname.toLowerCase().includes(normalizedQuery)
    );
  }, [requests, normalizedQuery]);

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#d8f1ee] via-[#e2f4f2] to-[#d5edf4]">
      {/* 1. HEADER + RICERCA + TAB */}
      <div className="shrink-0 space-y-3.5 px-4 pt-9 pb-3">
        <PageHeader
          title="Amici"
          onBack={() => navigate(-1)}
          rightAction={
            <CircleIconButton
              onClick={handleShareInvite}
              ariaLabel="Condividi invito"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            </CircleIconButton>
          }
        />

        {/* Campo ricerca per nickname */}
        <div className="flex items-center gap-2.5 rounded-full bg-white px-4 py-3 shadow-soft">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 shrink-0 text-text/45"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca per nickname"
            className="w-full bg-transparent text-sm font-medium text-text placeholder:text-text/45 focus:outline-none"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Cancella ricerca"
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-slate-200 text-text/60"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Switcher Amici / Richieste */}
        <div className="flex items-center rounded-full bg-white p-1.5 shadow-soft">
          <button
            type="button"
            onClick={() => setActiveTab("friends")}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-extrabold transition-all ${
              activeTab === "friends"
                ? "bg-[#26b59f] text-white shadow-sm"
                : "text-text/70"
            }`}
          >
            <span>Amici</span>
            <span
              className={`inline-flex min-w-[24px] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-extrabold ${
                activeTab === "friends"
                  ? "bg-white/25 text-white"
                  : "bg-slate-100 text-text/70"
              }`}
            >
              {friends.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("requests")}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-extrabold transition-all ${
              activeTab === "requests"
                ? "bg-[#26b59f] text-white shadow-sm"
                : "text-text/70"
            }`}
          >
            <span>Richieste</span>
            {requests.length > 0 && (
              <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-[#f05d67] px-1.5 py-0.5 text-xs font-extrabold text-white">
                {requests.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 2. CONTENUTO SCROLLABILE */}
      <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-8">
        {/* Banner "Invita un amico" */}
        <button
          type="button"
          onClick={handleShareInvite}
          className="flex w-full shrink-0 cursor-pointer items-center gap-3.5 rounded-[24px] border-2 border-[#f2d079] bg-[#fef4d6] px-4 py-3.5 text-left shadow-soft transition-transform active:scale-[0.98]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-soft">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-base font-extrabold leading-tight text-text">
              Invita un amico
            </p>
            <p className="mt-0.5 text-xs font-semibold text-text/65">
              Il primo che arriva guadagna il bonus
            </p>
          </div>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 shrink-0 text-text/70"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>

        {/* Lista Amici oppure Richieste */}
        {activeTab === "friends" ? (
          filteredFriends.length > 0 ? (
            <div className="flex flex-col gap-3">
              {filteredFriends.map((friend) => (
                <FriendCard
                  key={friend.id}
                  friend={friend}
                  onClick={onSelectFriend}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[24px] bg-white/80 px-5 py-8 text-center text-sm font-semibold text-text/60 shadow-soft">
              Nessun amico trovato per &ldquo;{searchQuery}&rdquo;
            </div>
          )
        ) : filteredRequests.length > 0 ? (
          <div className="flex flex-col gap-3">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="flex items-center gap-3.5 rounded-[24px] bg-white px-4 py-3.5 shadow-soft"
              >
                <div
                  style={{ backgroundColor: req.avatarColor }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white"
                >
                  {req.name.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-extrabold leading-tight text-text">
                    {req.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-text/50">
                    @{req.nickname} · {req.sentAtLabel}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDecline(req)}
                    aria-label={`Rifiuta richiesta di ${req.name}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-text/65 transition-transform active:scale-90"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAccept(req)}
                    aria-label={`Accetta richiesta di ${req.name}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#26b59f] text-white shadow-sm transition-transform active:scale-90"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] bg-white/80 px-5 py-8 text-center text-sm font-semibold text-text/60 shadow-soft">
            Nessuna richiesta in sospeso!
          </div>
        )}
      </main>

      {/* Toast conferma condivisione / accettazione */}
      {toastMessage && (
        <div className="pointer-events-none fixed inset-x-4 bottom-6 z-40 flex justify-center">
          <div className="rounded-full bg-text px-5 py-3 text-xs font-bold text-white shadow-lg">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}