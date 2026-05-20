import L from "leaflet";

export const STOP_MARKER_COLORS = {
  start: "#10b981",
  intermediate: "#3b82f6",
  end: "#ef4444",
  bus: "#7c3aed",
};

export function createStopCircleIcon(color) {
  return L.divIcon({
    className: "bus-stop-marker",
    html: `<span class="bus-stop-marker__dot" style="background:${color}"></span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

export function buildBusPopupHtml(busNumber, speed) {
  return `
    <div class="map-popup">
      <strong>${busNumber || "Bus"}</strong><br/>
      <span>Speed: ${speed ?? 0} km/h</span>
    </div>
  `;
}
