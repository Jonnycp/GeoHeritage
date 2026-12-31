import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import EnteHeader from "../../components/ente/EnteHeader";
import Button from "../../components/ui/Button";
import { auth } from "../../composition";
import { useMe } from "../../hooks/useStores";

export default function EnteSettings() {
  const me = useMe();
  const navigate = useNavigate();
  const ente = me?.ente;

  const rows: [string, string | undefined][] = [
    ["Nome pubblico", ente?.name],
    ["Email", me?.email],
    ["Città", ente?.city],
    ["Indirizzo", ente?.address],
    ["Partita IVA / C.F.", ente?.vatNumber],
    ["Telefono", ente?.phone],
    ["Sito web", ente?.website],
  ];

  return (
    <div className="flex flex-col gap-5">
      <EnteHeader
        title="Impostazioni"
        subtitle="Dati verificati dell'ente. Per modificarli contatta gli amministratori."
      />

      <section className="max-w-2xl rounded-3xl border border-[#e6f0ee] bg-white p-6 shadow-soft sm:p-7">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-[180px_1fr]">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-bold text-text-darker">{label}</dt>
              <dd className="font-extrabold text-text">{value || "—"}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 border-t border-[#edf4f2] pt-5">
          <Button
            type="button"
            variant="danger"
            onClick={async () => {
              await auth.logout();
              navigate("/ente/accedi", { replace: true });
            }}
            className="w-auto! inline-flex items-center justify-center gap-2 px-6! py-2.5! text-sm!"
          >
            <Icon icon="lucide:log-out" className="h-4 w-4" />
            Esci dall&apos;area enti
          </Button>
        </div>
      </section>
    </div>
  );
}
