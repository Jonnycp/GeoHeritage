interface QuizQuestionCardProps {
  categoryLabel?: string;
  points: number;
  question: string;
  className?: string;
}

export default function QuizQuestionCard({
  categoryLabel = "QUIZ LAMPO",
  points,
  question,
  className = "",
}: QuizQuestionCardProps) {
  return (
    <section
      className={`rounded-[28px] bg-white px-5 py-6 text-center shadow-soft ${className}`}
    >
      <div className="mb-3.5 flex justify-center">
        <span className="inline-flex items-center rounded-full bg-[#e2f5f2] px-3.5 py-1 text-xs font-extrabold tracking-wide text-secondary-darker uppercase">
          {categoryLabel} · +{points} PUNTI
        </span>
      </div>

      <h1 className="text-[22px] font-extrabold leading-snug text-text">
        {question}
      </h1>
    </section>
  );
}