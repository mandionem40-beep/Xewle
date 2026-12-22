import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { xewlePin } from "@/components/map/leafletPin";

function ClickCatcher({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function Refresh() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 250);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

export default function LocationPicker({ lat, lng, onChange }) {
  const hasPoint = typeof lat === "number" && typeof lng === "number";
  const center = hasPoint ? [lat, lng] : [5.3599, -4.0083];

  return (
    <MapContainer
      center={center}
      zoom={hasPoint ? 15 : 11}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap"
      />
      <ClickCatcher onPick={onChange} />
      {hasPoint ? (
        <Marker
          position={[lat, lng]}
          icon={xewlePin}
          draggable
          eventHandlers={{
            dragend(event) {
              const point = event.target.getLatLng();
              onChange(point.lat, point.lng);
            },
          }}
        />
      ) : null}
      <Refresh />
    </MapContainer>
  );
}