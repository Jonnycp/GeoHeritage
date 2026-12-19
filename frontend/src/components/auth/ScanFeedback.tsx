import { Icon } from "@iconify/react";
import Button from "../ui/Button";
import Mascot from "../brand/Mascot";

type Props = {
  icon: string;
  title: string;
  text: string;
  mascot?: string;
  actionLabel: string;
  onAction: () => void;
  onClose: () => void;
};

const ScanFeedback = ({ icon, title, text, mascot, actionLabel, onAction, onClose }: Props) => (
  <div className="flex flex-col items-center gap-4 text-center">
    <div className="grid size-28 place-items-center rounded-full bg-red-100">
      <div className="grid size-20 place-items-center rounded-full border-4 border-red-400 bg-white text-red-400">
        <Icon icon={icon} className="text-4xl" />
      </div>
    </div>
    <h2 className="font-title text-2xl">{title}</h2>
    <p className="text-balance text-sm text-text-darker">{text}</p>
    {mascot && (
      <Mascot imgClassName="w-24" bubbleClassName="text-balance">
        {mascot}
      </Mascot>
    )}
    <div className="mt-2 flex w-full flex-col gap-3">
      <Button onClick={onAction}>{actionLabel}</Button>
      <button onClick={onClose} className="font-title font-semibold text-secondary-darker">
        Chiudi
      </button>
    </div>
  </div>
);

export default ScanFeedback;