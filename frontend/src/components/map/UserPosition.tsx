import { Marker } from "react-map-gl/maplibre";

const UserPosition = ({ lat, lng }: { lat: number; lng: number }) => {
  return (
    <Marker longitude={lng} latitude={lat} anchor="center">
      <div className="relative flex items-center justify-center">
        <span className="absolute h-8 w-8 animate-ping rounded-full bg-[#2563EB]/30" />
        <span className="relative h-4 w-4 rounded-full border-[3px] border-white bg-[#2563EB] shadow-soft" />
      </div>
    </Marker>
  );
};

export default UserPosition;
