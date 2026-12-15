import occhiali from "../../../assets/mascot/gabbianoOcchiali.svg";
import felice from "../../../assets/mascot/gabbianoFelice.svg";

const Mascot = ({
    emotion = "occhiali",
  imgClassName = "",
  bubbleClassName = "",
  children,
}: {
    emotion?: "occhiali" | "felice";
  imgClassName?: string;
    bubbleClassName?: string;
  children: React.ReactNode;
}) => {
    const imgSrc = emotion === "felice" ? felice : occhiali;
  return (
    <div className="select-none flex relative items-center justify-center">
      <img src={imgSrc} alt="" className={`w-46 ${imgClassName}`} />
      <div
        className={`relative rounded-2xl border-[3px] border-paper-border bg-paper px-3.5 mb-5 py-3
      text-[18px] font-bold leading-snug text-paper-text shadow-soft h-fit 
      before:content-[''] before:absolute before:left-[-7.5px] before:bottom-3.5
    before:h-3 before:w-3 before:rotate-45 before:border-l-[3px] before:border-b-[3px]
    before:border-paper-border before:bg-paper before:rounded-bl-[3px]
      ${bubbleClassName}`}
      >
        {children}
      </div>
      
    </div>
  );
};

export default Mascot;
