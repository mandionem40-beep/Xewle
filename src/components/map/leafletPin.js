import L from "leaflet";

export const xewlePin = L.divIcon({
  className: "xewle-pin",
  html: '<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#5B1A3A;border:3px solid #D4AF61;box-shadow:0 8px 18px rgba(91,26,58,0.45)"></div>',
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});