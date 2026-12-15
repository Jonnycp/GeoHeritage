import { Swiper, SwiperSlide } from "swiper/react";
import RouteCard, { type RouteCardProps } from "./RouteCard";
import "swiper/css";

export interface RouteItem extends Omit<RouteCardProps, "onOpen"> {
  id: string | number;
}

interface NearbyRoutesProps {
  routes: RouteItem[];
  onSeeAll?: () => void;
  onOpenRoute?: (id: string | number) => void;
}

export default function NearbyRoutes({
  routes,
  onSeeAll,
  onOpenRoute,
}: NearbyRoutesProps) {
  return (
    <section className="mx-4 mt-6 rounded-[28px] bg-white/85 p-4 shadow-glass backdrop-blur-md">
      {/* Barretta decorativa in alto a sinistra */}
      <div className="mb-3 h-1.5 w-10 rounded-full bg-secondary/30" />

      {/* Header: Percorsi vicini a te + Vedi tutti */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl text-text">Percorsi vicini a te</h2>
        <button
          type="button"
          onClick={onSeeAll}
          className="text-sm font-bold text-secondary-darker active:opacity-70"
        >
          Vedi tutti
        </button>
      </div>

      {/* Swiper con le card */}
      <Swiper spaceBetween={12} slidesPerView={1.05}>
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
    </section>
  );
}