import occhiali from "../../../assets/mascot/gabbianoOcchiali.svg";
import felice from "../../../assets/mascot/gabbianoFelice.svg";

const MASCOT_IMAGES = {
  occhiali,
  felice,
};

const Mascot = ({
  variant = "occhiali",
  className = "",
  bubbleClassName = "",
  children,
}: {
  variant?: keyof typeof MASCOT_IMAGES;
  className?: string;
  bubbleClassName?: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="relative flex items-center">
      <img
        src={MASCOT_IMAGES[variant]}
        alt=""
        className={`w-46 ${className}`}
      />
      <div
        className={`h-fit rounded-[20px] border-[3px] border-paper-border bg-paper px-3.5 py-3 mb-5 text-sm font-bold leading-snug text-paper-text shadow-soft ${bubbleClassName}`}
      >
        {children}
      </div>
    </div>
  );
};

export default Mascot;
