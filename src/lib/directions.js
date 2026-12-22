// Lien d'itinéraire : celui collé par l'organisateur, sinon le point sur la carte, sinon l'adresse.
export function directionsLink(event) {
  const custom = String(event.map_link || "").trim();
  if (/^https?:\/\//i.test(custom)) return custom;
  if (typeof event.latitude === "number" && typeof event.longitude === "number") {
    return `https://www.google.com/maps/dir/?api=1&destination=${event.latitude},${event.longitude}&travelmode=driving`;
  }
  const place = event.venue_address || event.venue_name;
  return place
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
    : "";
}
