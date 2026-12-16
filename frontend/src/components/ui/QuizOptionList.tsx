export interface QuizOption {
  id: string;
  label: string;
}

interface QuizOptionsListProps {
  options: QuizOption[];
  selectedId: string | null;
  status: "idle" | "correct" | "wrong";
  correctId?: string;
  disabled?: boolean;
  onSelect: (id: string) => void;
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export default function QuizOptionsList({
  options,
  selectedId,
  status,
  correctId,
  disabled = false,
  onSelect,
}: QuizOptionsListProps) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((option, index) => {
        const letter = LETTERS[index] ?? String(index + 1);
        const isSelected = selectedId === option.id;
        const isConfirmedCorrect =
          status !== "idle" &&
          ((status === "correct" && isSelected) ||
            (disabled && correctId === option.id));
        const isConfirmedWrong = status === "wrong" && isSelected;

        let cardStyle =
          "border-2 border-transparent bg-white text-text shadow-soft";
        let badgeStyle = "bg-[#e2f5f2] text-secondary-darker";

        if (isConfirmedWrong) {
          cardStyle =
            "border-2 border-[#e5484d] bg-[#feeceb] text-text shadow-soft";
          badgeStyle = "bg-[#e5484d] text-white";
        } else if (isConfirmedCorrect || (status === "idle" && isSelected)) {
          cardStyle =
            "border-2 border-[#2d7a4f] bg-[#e6f6ee] text-text shadow-soft";
          badgeStyle = "bg-[#2d7a4f] text-white";
        }

        return (
          <button
            key={option.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(option.id)}
            className={`flex w-full items-center gap-3.5 rounded-[22px] px-4 py-3.5 text-left transition-all duration-200 ${
              disabled ? "cursor-default" : "cursor-pointer active:scale-[0.98]"
            } ${cardStyle}`}
          >
            {/* Quadrato lettera A / B / C / D */}
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold transition-colors ${badgeStyle}`}
            >
              {letter}
            </span>

            {/* Testo opzione */}
            <span className="flex-1 text-base font-bold leading-snug">
              {option.label}
            </span>

            {/* Check verde se selezionata / corretta */}
            {(isConfirmedCorrect || (status === "idle" && isSelected)) && (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 shrink-0 text-[#2d7a4f]"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}

            {/* Croce rossa se sbagliata */}
            {isConfirmedWrong && (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 shrink-0 text-[#e5484d]"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
}