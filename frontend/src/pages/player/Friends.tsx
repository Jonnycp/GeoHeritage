import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import type { FriendRequest } from "@geoheritage/types";
import PageHeader from "../../components/layout/PageHeader";
import TabPills from "../../components/layout/TabPills";
import FriendCard from "../../components/social/FriendCard";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Spinner from "../../components/ui/Spinner";
import Toast from "../../components/ui/Toast";
import { socialRepository } from "../../composition";
import { ApiError } from "../../data/api/RestApiClient";
import { useAsync } from "../../hooks/useStores";

export default function Friends() {
  const friendsQuery = useAsync(() => socialRepository.friends(), []);
  const requestsQuery = useAsync(() => socialRepository.requests(), []);
  const [activeTab, setActiveTab] = useState<"friends" | "requests">("friends");
  const [searchQuery, setSearchQuery] = useState("");
  const [sending, setSending] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const friends = useMemo(() => friendsQuery.data?.data ?? [], [friendsQuery.data]);
  const requests = useMemo(() => requestsQuery.data?.data ?? [], [requestsQuery.data]);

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
      url: window.location.origin,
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
      /* finestra di condivisione chiusa */
    }
  }

  async function handleSendRequest() {
    const nickname = searchQuery.trim();
    if (nickname.length < 3 || sending) return;
    setSending(true);
    try {
      await socialRepository.sendRequest(nickname);
      setSearchQuery("");
      showToast(`Richiesta inviata a ${nickname}!`);
      friendsQuery.reload();
      requestsQuery.reload();
    } catch (e) {
      showToast(e instanceof ApiError ? e.message : "Impossibile inviare la richiesta.");
    } finally {
      setSending(false);
    }
  }

  async function handleAnswer(req: FriendRequest, action: "accept" | "decline") {
    try {
      await socialRepository.answerRequest(req.id, action);
      requestsQuery.reload();
      if (action === "accept") {
        friendsQuery.reload();
        showToast(`${req.from.nickname} è ora tra i tuoi amici!`);
      }
    } catch (e) {
      showToast(e instanceof ApiError ? e.message : "Errore durante l'operazione.");
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFriends = useMemo(() => {
    if (!normalizedQuery) return friends;
    return friends.filter((f) => f.nickname.toLowerCase().includes(normalizedQuery));
  }, [friends, normalizedQuery]);

  const filteredRequests = useMemo(() => {
    if (!normalizedQuery) return requests;
    return requests.filter((r) => r.from.nickname.toLowerCase().includes(normalizedQuery));
  }, [requests, normalizedQuery]);

  return (
    <div className="relative flex h-dvh w-full flex-col bg-bg">
      <div className="shrink-0 space-y-3.5 px-4 pt-9 pb-3">
        <PageHeader
          title="Amici"
          rightAction={
            <Button
              variant="pill"
              aria-label="Invita un amico"
              className="px-3! py-3! active:scale-95!"
              onClick={() => void handleShareInvite()}
            >
              <Icon icon="lucide:share" className="h-5 w-5" />
            </Button>
          }
        />

        <div className="flex items-center gap-2">
          <Input
            id="nickname-search"
            type="text"
            variant="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery("")}
            placeholder="Cerca o aggiungi per nickname"
            className="min-w-0 flex-1"
            icon={<Icon icon="lucide:search" className="h-5 w-5 stroke-[2.2]" />}
          />
          {searchQuery.trim().length >= 3 && (
            <Button
              type="button"
              variant="primary"
              disabled={sending}
              onClick={() => void handleSendRequest()}
              className="w-auto! shrink-0 px-4! py-2.5! text-sm!"
            >
              Aggiungi
            </Button>
          )}
        </div>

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

      <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-8">
        <button
          type="button"
          onClick={() => void handleShareInvite()}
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

        {friendsQuery.loading && friends.length === 0 ? (
          <Spinner label="Carico la lista amici…" />
        ) : activeTab === "friends" ? (
          filteredFriends.length > 0 ? (
            <div className="flex flex-col gap-3">
              {filteredFriends.map((friend) => (
                <FriendCard key={friend.id} friend={friend} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white/80 px-5 py-8 text-center text-sm font-semibold text-text/60 shadow-soft">
              {searchQuery
                ? `Nessun amico trovato per «${searchQuery}». Premi Aggiungi per inviare la richiesta!`
                : "Ancora nessun amico. Cercalo per nickname!"}
            </div>
          )
        ) : filteredRequests.length > 0 ? (
          <div className="flex flex-col gap-3">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="flex items-center gap-3.5 rounded-3xl bg-white px-4 py-3.5 shadow-soft"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-lg font-extrabold text-white">
                  {req.from.userImageUrl ? (
                    <img
                      src={req.from.userImageUrl}
                      alt={req.from.nickname}
                      className="h-full w-full rounded-full object-cover"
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
                    onClick={() => void handleAnswer(req, "decline")}
                    aria-label={`Rifiuta richiesta di ${req.from.nickname}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-text/65 transition-transform active:scale-90"
                  >
                    <Icon icon="lucide:x" className="h-4 w-4 stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleAnswer(req, "accept")}
                    aria-label={`Accetta richiesta di ${req.from.nickname}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#26b59f] text-white shadow-sm transition-transform active:scale-90"
                  >
                    <Icon icon="lucide:check" className="h-4 w-4 stroke-[2.8]" />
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

      {toastMessage && <Toast message={toastMessage} />}
    </div>
  );
}
