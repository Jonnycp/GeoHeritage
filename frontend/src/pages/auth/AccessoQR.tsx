import { useState } from "react";
import Logo from "../../components/brand/Logo";
import Button from "../../components/ui/Button";
import Mascot from "../../components/brand/Mascot";
import Select from "../../components/ui/Select";
import QrScanner from "../../components/auth/QrScanner";
import LoginModalContent from "../../components/auth/LoginModalContent";
import { Icon } from "@iconify/react";
import clouds from "../../../assets/clouds.svg";
import Modal from "../../components/layout/Modal";
import { useNavigate } from "react-router";

const AccessoQR = () => {
  const [language, setLanguage] = useState("it");
  const [modalOpened, setModalOpened] = useState<"qr" | "login" | null>(null);
  const navigate = useNavigate();

  return (
    <main className="flex flex-col justify-between h-dvh p-4">
      <section className="min-h-0 flex-1">
        <header className="flex justify-between items-center">
          <Logo />
          <Select
            options={[
              { value: "it", label: "IT" },
              { value: "en", label: "EN" },
            ]}
            value={language}
            onChange={(value) => setLanguage(value)}
          />
        </header>
        <div className="relative flex flex-col gap-4 justify-center text-center">
          <img
            src={clouds}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 w-full max-w-md object-contain"
          />
          <Mascot imgClassName="w-56" bubbleClassName="text-balance">
            Ciao esploratore! Pronto a scoprire la città?
          </Mascot>
          <h2 className="font-title text-3xl">Benvenuto, esploratore!</h2>
          Scansiona il QR code dell'InfoPoint e parti con la tua caccia al
          tesoro tra le strade della città.
        </div>
      </section>
      <div className="flex flex-col gap-4 mt-8">
        <Button variant="primary" onClick={() => setModalOpened("qr")}>
          Scansiona il QR
        </Button>
        <Button variant="secondary" onClick={() => setModalOpened("login")}>
          Ho già un account
        </Button>
        <div className="text-center text-sm bg-alert rounded-full py-2 px-2 mx-6">
          <Icon icon="at-icons:lock" className="inline text-xl mr-2" />
          Senza il QR di un ente non si può giocare
        </div>
      </div>

      <Modal open={!!modalOpened} onClose={() => setModalOpened(null)}>
        {modalOpened === "qr" ? (
          <QrScanner
            onClose={() => setModalOpened(null)}
            onValidate={async () => {
              //TODO: controllo codice QR con backend
              navigate("/sign-up");
              return true;
            }}
          />
        ) : (
          <LoginModalContent
            onClose={() => setModalOpened(null)}
            onSuccess={() => navigate("/home")}
          />
        )}
      </Modal>
    </main>
  );
};

export default AccessoQR;
