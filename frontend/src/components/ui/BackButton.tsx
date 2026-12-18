import { Icon } from "@iconify/react";
import { useNavigate } from "react-router";

const BackButton = () => {
  const navigate = useNavigate();
  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/home");
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Torna indietro"
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-text shadow-soft backdrop-blur-sm transition-transform active:scale-95"
    >
      <Icon icon="lucide:chevron-left" className="h-6 w-6" />
    </button>
  );
};

export default BackButton;
