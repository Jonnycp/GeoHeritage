import { useMemo, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import FriendCard from "../../components/social/FriendCard";
import type { Friend, FriendRequest } from "@geoheritage/types";
import { MOCK_FRIENDS, MOCK_REQUESTS } from "../../data/mockFriends";
import Button from "../../components/ui/Button";
import { Icon } from "@iconify/react";
import Input from "../../components/ui/Input";
import TabPills from "../../components/layout/TabPills";
import Toast from "../../components/ui/Toast";

export default function Friends() {
  const [friends, setFriends] = useState<Friend[]>(MOCK_FRIENDS);
  const [requests, setRequests] = useState<FriendRequest[]>(MOCK_REQUESTS);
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
      title: "Unisciti a me su GeoHeritage!",
      text: "Vieni a giocare ai percorsi con me: il primo che arriva guadagna il bonus!",
      url: window.location.origin, //TODO: linkInvito
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.origin);
        showToast("Link di invito copiato negli appunti!");
      } else {
        showToast("Condividi questo link con i tuoi amici!");
      }
    } catch {
      // L'utente ha chiuso la schermata di condivisione nativa
    }
  }

  function handleAccept(req: FriendRequest) {
    setRequests((prev) => prev.filter((item) => item.id !== req.id));
    setFriends((prev) => [
      {
        ...req.from,
        isPlaying: false,
        lastSeenLabel: "Appena aggiunto",
      },
      ...prev,
    ]);
    showToast(`${req.from.nickname} è ora tra i tuoi amici!`);
  }

  function handleDecline(req: FriendRequest) {
    setRequests((prev) => prev.filter((item) => item.id !== req.id));
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFriends = useMemo(() => {
    if (!normalizedQuery) return friends;
    return friends.filter((f) =>
      f.nickname.toLowerCase().includes(normalizedQuery),
    );
  }, [friends, normalizedQuery]);

  const filteredRequests = useMemo(() => {
    if (!normalizedQuery) return requests;
    return requests.filter((r) =>
      r.from.nickname.toLowerCase().includes(normalizedQuery),
    );
  }, [requests, normalizedQuery]);

  return (
    <div className="relative flex h-dvh w-full flex-col bg-bg">
      {/* 1. HEADER + RICERCA + TAB */}
      <div className="shrink-0 space-y-3.5 px-4 pt-9 pb-3">
        <PageHeader
          title="Amici"
          rightAction={
            <Button
              variant="pill"
              aria-label="Invita un amico"
              className="px-3! py-3! active:scale-95!"
              onClick={handleShareInvite}
            >
              <Icon icon="lucide:share" className="h-5 w-5" />
            </Button>
          }
        />

        {/* Campo ricerca per nickname */}
        <Input
          id="nickname-search"
          type="text"
          variant="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onClear={() => setSearchQuery("")}
          placeholder="Cerca per nickname"
          icon={<Icon icon="lucide:search" className="h-5 w-5 stroke-[2.2]" />}
        />

        {/* Switcher Amici / Richieste */}
        <TabPills
          variant="white-secondary"
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          tabs={[
            {
              id: "friends",
              label: "Amici",
              badge: (
                <span
                  className={`inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-extrabold ${
                    activeTab === "friends"
                      ? "bg-white/25 text-white"
                      : "bg-slate-100 text-text/70"
                  }`}
                >
                  {friends.length}
                </span>
              ),
            },
            {
              id: "requests",
              label: "Richieste",
              badge:
                requests.length > 0 ? (
                  <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-[#f05d67] px-1.5 py-0.5 text-xs font-extrabold text-white">
                    {requests.length}
                  </span>
                ) : undefined,
            },
          ]}
        />
      </div>

      {/* 2. CONTENUTO SCROLLABILE */}
      <main className="flex min-h-0 flex-1 flex-col gap-3 px-4 pb-8">
        {/* Banner "Invita un amico" */}
        <button
          type="button"
          onClick={handleShareInvite}
          className="flex w-full shrink-0 cursor-pointer items-center gap-3.5 rounded-3xl border-2 border-[#f2d079] bg-[#fef4d6] px-4 py-3.5 text-left shadow-soft transition-transform active:scale-[0.98]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-soft">
            <Icon icon="lucide:plus" className="h-5 w-5 stroke-[2.8]" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-base font-extrabold leading-tight text-text">
              Invita un amico
            </p>
            <p className="mt-0.5 text-xs font-semibold text-text/65">
              Sfida i tuoi amici e guadagna punti extra!
            </p>
          </div>

          <Icon
            icon="lucide:chevron-right"
            className="h-5 w-5 shrink-0 stroke-[2.5] text-text/70"
          />
        </button>

        {/* Lista Amici oppure Richieste */}
        {activeTab === "friends" ? (
          filteredFriends.length > 0 ? (
            <div className="flex flex-col gap-3">
              {filteredFriends.map((friend) => (
                <FriendCard
                  key={friend.id}
                  friend={friend}
                  onClick={() => {}}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white/80 px-5 py-8 text-center text-sm font-semibold text-text/60 shadow-soft">
              Nessun amico trovato per '{searchQuery}'
            </div>
          )
        ) : filteredRequests.length > 0 ? (
          <div className="flex flex-col gap-3">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="flex items-center gap-3.5 rounded-3xl bg-white px-4 py-3.5 shadow-soft"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white bg-primary">
                  {req.from.userImageUrl ? (
                    <img
                      src={req.from.userImageUrl}
                      alt={req.from.nickname}
                      className="h-full w-full rounded-full"
                    />
                  ) : (
                    req.from.nickname.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-extrabold leading-tight text-text">
                    {req.from.nickname}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-text/50">
                    {req.createdAt}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDecline(req)}
                    aria-label={`Rifiuta richiesta di ${req.from.nickname}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-text/65 transition-transform active:scale-90"
                  >
                    <Icon icon="lucide:x" className="h-4 w-4 stroke-[2.5]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAccept(req)}
                    aria-label={`Accetta richiesta di ${req.from.nickname}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#26b59f] text-white shadow-sm transition-transform active:scale-90"
                  >
                    <Icon
                      icon="lucide:check"
                      className="h-4 w-4 stroke-[2.8]"
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white/80 px-5 py-8 text-center text-sm font-semibold text-text/60 shadow-soft">
            Nessuna richiesta in sospeso!
          </div>
        )}
      </main>

      {/* Toast conferma condivisione / accettazione */}
      {toastMessage && <Toast message={toastMessage} />}
    </div>
  );
}
