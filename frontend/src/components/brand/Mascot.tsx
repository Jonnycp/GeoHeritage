import occhiali from "../../../assets/mascot/gabbianoOcchiali.svg";
import felice from "../../../assets/mascot/gabbianoFelice.svg";

const MASCOT_IMAGES = {
  occhiali,
  felice,
};

const Mascot = ({
  variant = "occhiali",
  className = "",
  imgClassName = "",
  bubbleClassName = "",
  children,
}: {
  variant?: keyof typeof MASCOT_IMAGES;
  className?: string;
  imgClassName?: string;
  bubbleClassName?: string;
  children: React.ReactNode;
}) => {
  return (
    <div className={`relative flex items-center ${className}`}>
      <img
        src={MASCOT_IMAGES[variant]}
        alt=""
        className={`w-46 ${imgClassName}`}
      />
      <div
        className={`relative rounded-2xl border-[3px] border-paper-border bg-paper px-3.5 mb-5 py-3
      text-[18px] font-bold leading-snug text-paper-text shadow-soft h-fit 
      before:content-[''] before:absolute before:left-[-7.5px] before:bottom-3.5
    before:h-3 before:w-3 before:rotate-45 before:border-l-[3px] before:border-b-[3px]
    before:border-paper-border before:bg-paper before:rounded-bl-[3px]
      ${bubbleClassName}`}>
        {children}
      </div>
    </div>
  );
};

export default Mascot;
