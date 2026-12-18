import Button from "../ui/Button";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";

const NoRoute = () => {
    const navigate = useNavigate();

    return <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-bg px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-secondary-darker">
          <Icon icon="lucide:map-pin-off" className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-title text-2xl font-bold text-text">
          Percorso non trovato
        </h1>
        <p className="mt-2 text-sm font-semibold text-text-darker">
          Il percorso selezionato non è più disponibile.
        </p>
        <div className="mt-6 w-full max-w-xs">
          <Button variant="primary" onClick={() => navigate("/home")}>
            Torna alla mappa
          </Button>
        </div>
      </div>
};

export default NoRoute;