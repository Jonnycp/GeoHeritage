import { useState } from "react";
import { Icon } from "@iconify/react";
import { enteRepository } from "../../composition";
import { errorMessage } from "../ui/errorMessage";
import { inputCls } from "./EnteUi";

export default function MediaInput({
  value,
  onChange,
  accept = "image/*",
}: {
  value?: string;
  onChange: (url: string | undefined) => void;
  accept?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {value && accept.startsWith("image") && (
          <img
            src={value}
            alt=""
            className="size-10 rounded-lg object-cover"
          />
        )}
        <input
          className={inputCls}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value || undefined)}
          placeholder="/media/… oppure carica un file"
        />
        <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border-2 border-[#CDE9E3] px-3 py-2 text-sm font-bold text-secondary-darker">
          <Icon
            icon={busy ? "lucide:loader" : "lucide:upload"}
            className={busy ? "animate-spin" : ""}
          />
          Carica
          <input
            type="file"
            accept={accept}
            className="hidden"
            disabled={busy}
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setBusy(true);
              setError(null);
              try {
                onChange((await enteRepository.uploadMedia(file)).url);
              } catch (uploadError) {
                setError(errorMessage(uploadError));
              } finally {
                setBusy(false);
                event.target.value = "";
              }
            }}
          />
        </label>
      </div>
      {error && <span className="text-xs font-bold text-red-500">{error}</span>}
    </div>
  );
}
