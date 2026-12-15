import occhiali from "../../../assets/mascot/gabbianoOcchiali.svg";

const Mascot = ({
  imgClassName = "",
  bubbleClassName = "",
  children,
}: {
  imgClassName?: string;
    bubbleClassName?: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="select-none flex relative items-center justify-center">
      <img src={occhiali} alt="" className={`w-46 ${imgClassName}`} />
      <div
        className={`rounded-2xl border-[3px] border-paper-border bg-paper px-3.5 mb-5 py-3
      text-sm font-bold leading-snug text-paper-text shadow-soft h-fit ${bubbleClassName}`}
      >
        {children}
      </div>
    </div>
  );
};

export default Mascot;
