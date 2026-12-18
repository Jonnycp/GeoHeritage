import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import BottomSheet, { type SheetState } from "../layout/BottomSheet";
import RouteCard from "./RouteCard";

interface NearbyRoutesProps {
  routes: any[];
  onSwipe: (routeId: number) => void;
  onClick: (routeId: number) => void;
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
      title={`Percorsi vicini a te`}
      action={
        <button
          type="button"
          onClick={() => setSheetState(isExpanded ? "collapsed" : "expanded")}
          className="text-sm font-bold whitespace-nowrap text-secondary-darker active:opacity-70"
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
          key={routes.map((r) => r.route.id).join("-")}
          spaceBetween={12}
          slidesPerView={1.05}
          onSlideChange={(s) => onSwipe(routes[s.activeIndex].route.id)}
        >
          {routes.map(({ route, distanceMeters }) => (
            <SwiperSlide key={route.id} className="pb-2">
              <RouteCard
                imageUrl={route.imageUrl}
                title={route.title}
                plays={{
                  playerIds: ["player1", "player2", "player3"],
                  total: route.plays,
                }}
                durationMinutes={route.durationMinutes}
                stopsCount={route.stops.length}
                distanceMeters={distanceMeters}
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