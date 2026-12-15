import occhiali from "../../../assets/mascot/gabbianoOcchiali.svg";

const Mascot = ({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="flex relative items-center">
      <img src={occhiali} alt="" className={`w-46 ${className}`} />
      <div
        className={`rounded-[20px] border-[3px] border-paper-border bg-paper px-3.5 mb-5 py-3
      text-sm font-bold leading-snug text-paper-text shadow-soft h-fit ${className}`}
      >
        {children}
      </div>
    </div>
  );
};

export default Mascot;
