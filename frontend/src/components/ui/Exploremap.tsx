import Map, { Marker, Source, Layer, GeolocateControl } from "react-map-gl/mapbox";
import { Icon } from "@iconify/react";
import "mapbox-gl/dist/mapbox-gl.css";

export interface MapStop {
  id: string | number;
  name: string;
  lat: number;
  lng: number;
  color: "secondary" | "primary" | "yellow" | "coral";
}

interface ExploreMapProps {
  stops: MapStop[];
  onSelectStop?: (stop: MapStop) => void;
}

const PIN_COLORS: Record<MapStop["color"], string> = {
  secondary: "bg-secondary",
  primary: "bg-primary",
  yellow: "bg-[#f9c835]",
  coral: "bg-[#ff6b6b]",
};