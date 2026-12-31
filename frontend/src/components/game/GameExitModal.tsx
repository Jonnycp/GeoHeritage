import { Icon } from "@iconify/react";
import Modal from "../layout/Modal";
import Button from "../ui/Button";

interface GameExitModalProps {
  open: boolean;
  title?: string;
  description?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function GameExitModal({
  open,
  title = "Vuoi uscire dalla sfida?",
  description = "I progressi già completati resteranno salvati.",
  onCancel,
  onConfirm,
}: GameExitModalProps) {
  return (
    <Modal open={open} onClose={onCancel}>
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ff6b6b]/15 text-[#d94848]">
          <Icon icon="lucide:log-out" className="h-7 w-7" />
        </div>

        <h2 className="mt-4 text-xl text-text">{title}</h2>
        <p className="mt-2 text-sm font-semibold text-text-darker">
          {description}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Continua a giocare
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm}>
            Esci
          </Button>
        </div>
      </div>
    </Modal>
  );
}