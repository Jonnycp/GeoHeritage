import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import RouteCard, { type RouteCardProps } from "./RouteCard";

export interface RouteItem extends Omit<RouteCardProps, "onOpen"> {
  id: string | number;
}

interface NearbyRoutesProps {
  routes: RouteItem[];
  onSeeAll?: () => void;
  onOpenRoute?: (id: string | number) => void;
  onSlideChange?: (index: number) => void;
}

const PEEK_HEIGHT = 68;

export default function NearbyRoutes({
  routes,
  onSeeAll,
  onOpenRoute,
  onSlideChange,
}: NearbyRoutesProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [dragY, setDragY] = useState<number | null>(null);

  const sheetRef = useRef<HTMLElement>(null);
  const startYRef = useRef(0);
  const maxTranslateRef = useRef(0);
  const movedRef = useRef(false);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    movedRef.current = false;

    const fullHeight = sheetRef.current?.offsetHeight ?? 320;
    maxTranslateRef.current = Math.max(0, fullHeight - PEEK_HEIGHT);
    setDragY(isCollapsed ? maxTranslateRef.current : 0);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (dragY === null) return;

    const delta = e.clientY - startYRef.current;
    if (Math.abs(delta) > 6) movedRef.current = true;

    const base = isCollapsed ? maxTranslateRef.current : 0;
    const raw = base + delta;
    const max = maxTranslateRef.current;

    if (raw < 0) {
      setDragY(raw * 0.2);
    } else if (raw > max) {
      setDragY(max + (raw - max) * 0.2);
    } else {
      setDragY(raw);
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (dragY === null) return;
    const delta = e.clientY - startYRef.current;

    if (!movedRef.current) {
      setIsCollapsed((prev) => !prev);
    } else if (!isCollapsed && delta > 50) {
      setIsCollapsed(true);
    } else if (isCollapsed && delta < -50) {
      setIsCollapsed(false);
    }

    setDragY(null);
  }

  const isDragging = dragY !== null;

  return (
    <section
  ref={sheetRef}
  style={{
    transform: isDragging
      ? `translateY(${dragY}px)`
      : isCollapsed
        ? `translateY(calc(100% - ${PEEK_HEIGHT}px))`
        : "translateY(0px)",
  }}
  className={`mx-4 rounded-[28px] bg-white/90 p-4 shadow-glass backdrop-blur-md ${
    isCollapsed && !isDragging ? "pointer-events-none" : "pointer-events-auto"
  } ${
    isDragging
      ? "transition-none"
      : "transition-transform duration-300 ease-out"
  }`}
>
  {/* Zona trascinabile: barretta + header */}
  <div
    onPointerDown={handlePointerDown}
    onPointerMove={handlePointerMove}
    onPointerUp={handlePointerUp}
    onPointerCancel={() => setDragY(null)}
    className="pointer-events-auto touch-none cursor-grab select-none active:cursor-grabbing"
  >
    <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-secondary/40" />

    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-xl text-text">Percorsi vicini a te</h2>
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onSeeAll}
        className="text-sm font-bold text-secondary-darker active:opacity-70"
      >
        Vedi tutti
      </button>
    </div>
  </div>

  {/* Carosello Swiper (disattiva tocchi quando il cassetto è abbassato) */}
  <div className={isCollapsed && !isDragging ? "pointer-events-none" : ""}>
    <Swiper
      spaceBetween={12}
      slidesPerView={1.05}
      onSlideChange={(swiper) => onSlideChange?.(swiper.activeIndex)}
    >
      {routes.map((route) => (
        <SwiperSlide key={route.id} className="pb-2">
          <RouteCard
            imageUrl={route.imageUrl}
            title={route.title}
            plays={route.plays}
            durationMinutes={route.durationMinutes}
            stopsCount={route.stopsCount}
            distanceMeters={route.distanceMeters}
            badge={route.badge}
            onOpen={() => onOpenRoute?.(route.id)}
          />
        </SwiperSlide>
      ))}
    </Swiper>
  </div>
</section>
  );
}