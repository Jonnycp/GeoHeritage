import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@iconify/react";

export type SheetState = "collapsed" | "expanded";
const SWIPE_THRESHOLD = 40;

interface BottomSheetProps {
  state: SheetState;
  onStateChange: (state: SheetState) => void;
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function BottomSheet({
  state,
  onStateChange,
  title,
  action,
  children,
  className = "",
}: BottomSheetProps) {
  const [dragY, setDragY] = useState(0);
  const startY = useRef<number | null>(null);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    startY.current = e.clientY;
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (startY.current === null) return;
    setDragY((e.clientY - startY.current) * 0.35);
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    if (startY.current === null) return;
    const delta = e.clientY - startY.current;
    startY.current = null;
    setDragY(0);

    if (delta < -SWIPE_THRESHOLD) onStateChange("expanded");
    else if (delta > SWIPE_THRESHOLD) onStateChange("collapsed");
    else onStateChange(state === "collapsed" ? "expanded" : "collapsed"); // tap
  }

  const isOpen = state === "expanded";

  return (
    <section
      style={{ transform: `translateY(${dragY}px)` }}
      className={`pointer-events-auto mx-4 flex flex-col rounded-[28px] bg-white/90 px-4 pt-2 pb-3 shadow-glass backdrop-blur-md ${
        dragY === 0 ? "transition-transform duration-300 ease-out" : ""
      } ${state === "expanded" ? "max-h-[75dvh]" : ""} ${className}`}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          startY.current = null;
          setDragY(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onStateChange(isOpen ? "collapsed" : "expanded");
        }}
        className="shrink-0 cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-secondary/40" />
        <div className="flex min-h-9 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <Icon icon="akar-icons:chevron-down" className="text-xl" rotate={isOpen ? 0 : 90}/>
            <h2 className="truncate text-xl text-text">{title}</h2>
          </div>
          {action && (
            <div onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
              {action}
            </div>
          )}
        </div>
      </div>

      <div
        className={`grid min-h-0 transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div
          inert={!isOpen}
          className={`min-h-0 ${state === "expanded" ? "overflow-y-auto" : "overflow-hidden"}`}
        >
          <div className="pt-2">{children}</div>
        </div>
      </div>
    </section>
  );
}
