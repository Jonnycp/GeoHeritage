import GameTopBar from "../components/ui/GameTopBar";

export default function Introgame() {
  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-[#d5eff4]">
      <header className="px-4 pt-9 pb-3">
        <GameTopBar
          currentStep={2}
          totalSteps={5}
          onClose={() => console.log("Esci dal gioco")}
        />
      </header>
    </div>
  );
}