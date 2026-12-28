import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import Logo from "../../components/brand/Logo";
import Mascot from "../../components/brand/Mascot";
import clouds from "../../../assets/clouds.svg";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";

const Register = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ email?: string; username?: string }>(
    {},
  );
  const [isDisabled, setIsDisabled] = useState(true);

  useEffect(() => {
    if (!username && !email) return;

    const usernameError = validateNickname(username);
    const emailError = validateEmail(email);

    if (usernameError || emailError) {
      setErrors({ username: usernameError, email: emailError });
      setIsDisabled(true);
    } else {
      setErrors({});
      setIsDisabled(false);
    }
  }, [username, email]);

  const validateNickname = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return "Inserisci un nickname per giocare";
    if (trimmed.length < 3) return "Il nickname deve avere almeno 3 caratteri";
    return undefined;
  };

  const validateEmail = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return "Inserisci la tua email";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "Inserisci un indirizzo email valido";
    }
    return undefined;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsDisabled(false);

    const usernameError = validateNickname(username);
    const emailError = validateEmail(email);

    if (usernameError || emailError) {
      setErrors({ username: usernameError, email: emailError });
      setIsDisabled(true);
      return;
    }
  };

  return (
    <main className="flex flex-col gap-2 h-dvh p-4">
      <header className="flex justify-between items-center mb-2">
        <button
          onClick={() => navigate(-1)}
          className="bg-white rounded-full p-2 text-xl cursor-pointer active:scale-90 transition-all duration-100"
        >
          <Icon icon="akar-icons:chevron-left" />
        </button>
        <Logo onlyLogo />
      </header>
      <div>
        <img
          src={clouds}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -z-10 w-full max-w-md object-contain"
        />

        <section>
          <div className="select-none flex border-3 border-[#FFC93C] rounded-3xl p-3 gap-4 shadow-soft bg-white items-center">
            <img
              src={`https://api.dicebear.com/11.x/moods/svg?seed=Baresi`}
              alt="InfoPoint"
              className="w-14 rounded-full"
            />
            <div className="flex flex-col justify-center text-md tracking-tighter flex-1">
              Giochi con
              <strong className="font-extrabold text-lg tracking-tight truncate">
                InfoPoint Bari Vecchia
              </strong>
            </div>
            <span className="flex h-fit items-center gap-1 p-2 text-green-500 rounded-xl bg-[#E1F7E4] font-medium">
              <Icon icon="akar-icons:check" /> Verificato
            </span>
          </div>

          <Mascot
            variant="felice"
            bubbleClassName="mr-20 text-balance"
            imgClassName="w-40!"
          >
            Prima di partire, come ti chiami esploratore?
          </Mascot>

          <form onSubmit={handleSubmit}>
            <Input
              type="text"
              label="Il tuo nickname"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Gabbiano Viaggiatore"
              icon="ic:round-person"
              color="primary"
              minLength={3}
              maxLength={10}
              error={errors.username}
            />
            <Input
              type="email"
              label="La tua email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@esempio.it"
              icon="ic:round-email"
              color="secondary"
              error={errors.email}
            />
            <Button
              type="submit"
              variant="primary"
              className="w-full mt-4"
              disabled={isDisabled}
            >
              Crea il mio profilo
            </Button>
          </form>
        </section>
        <section className="mt-4">
          <span className="flex items-center gap-3 w-full text-sm font-bold text-text-darker before:h-[1.5px] before:flex-1 before:rounded-full before:bg-white/80 before:content-[''] after:h-[1.5px] after:flex-1 after:rounded-full after:bg-white/80 after:content-['']">
            oppure
          </span>
          <div className="flex gap-4">
            <Button
              variant="secondary"
              className="w-full mt-4 inline-flex justify-center gap-2 items-center"
            >
              <Icon icon="akar-icons:google-fill" className="text-xl" />
              Google
            </Button>
            <Button
              variant="secondary"
              className="w-full mt-4 inline-flex justify-center gap-2 items-center"
            >
              <Icon icon="ant-design:apple-filled" className="text-xl" />
              Apple
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Register;
