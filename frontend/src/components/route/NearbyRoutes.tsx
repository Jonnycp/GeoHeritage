import { useState } from "react";
import type { RouteSummary } from "@geoheritage/types";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import BottomSheet, { type SheetState } from "../layout/BottomSheet";
import RouteCard from "./RouteCard";

interface NearbyRoutesProps {
  routes: RouteSummary[];
  onSwipe: (routeId: string) => void;
  onClick: (routeId: string) => void;
}

export default function NearbyRoutes({
  routes,
  onSwipe,
  onClick,
}: NearbyRoutesProps) {
  const [sheetState, setSheetState] = useState<SheetState>("collapsed");
  const isExpanded = sheetState === "expanded";

  return (
    <BottomSheet
      state={sheetState}
      onStateChange={setSheetState}
      title="Percorsi vicini a te"
      action={
        <button
          type="button"
          onClick={() => setSheetState(isExpanded ? "collapsed" : "expanded")}
          className="whitespace-nowrap text-sm font-bold text-secondary-darker active:opacity-70"
        >
          {isExpanded ? "Riduci" : "Vedi tutti"}
        </button>
      }
    >
      {routes.length === 0 ? (
        <p className="py-4 text-center text-sm font-semibold text-text-darker">
          Nessun percorso qui intorno. Prova ad allontanarti un po'!
        </p>
      ) : (
        <Swiper
          key={routes.map((r) => r.id).join("-")}
          spaceBetween={12}
          slidesPerView={1.05}
          onSlideChange={(s) => {
            const route = routes[s.activeIndex];
            if (route) onSwipe(route.id);
          }}
        >
          {routes.map((route) => (
            <SwiperSlide key={route.id} className="pb-2">
              <RouteCard
                imageUrl={route.imageUrl}
                title={route.title}
                plays={{
                  recentPlayers: route.recentPlayers,
                  total: route.plays,
                }}
                durationMinutes={route.durationMinutes}
                stopsCount={route.stopsCount}
                distanceMeters={route.distanceMeters}
                badge={route.badge}
                onOpen={() => onClick(route.id)}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </BottomSheet>
  );
}
