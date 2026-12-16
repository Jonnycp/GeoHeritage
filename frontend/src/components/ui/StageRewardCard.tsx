export interface StageRewardCardProps {
  cardNumber: number;
  title: string;
  imageUrl: string;
  isNew?: boolean;
  className?: string;
}

export default function StageRewardCard({
  cardNumber,
  title,
  imageUrl,
  isNew = false,
  className = "",
}: StageRewardCardProps) {
  return (
    <div
      className={`w-[210px] rotate-[3deg] rounded-[26px] bg-white p-3.5 text-center shadow-[0_14px_32px_rgba(15,23,42,0.12)] ${className}`}
    >
      <div className="aspect-square w-full overflow-hidden rounded-[18px] bg-[#bfe3ee]">
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover"
        />
      </div>

      <p className="mt-3 text-sm font-extrabold text-text">
        Carta n. {cardNumber} · {title}
      </p>

      {isNew && (
        <div className="mt-1.5 flex justify-center">
          <span className="inline-flex items-center rounded-full bg-primary px-3 py-0.5 text-[10px] font-extrabold tracking-wider text-white uppercase">
            NUOVA
          </span>
        </div>
      )}
    </div>
  );
}