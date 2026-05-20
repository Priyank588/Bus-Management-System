import { useEffect } from "react";
import { useMap } from "react-leaflet";

const DEFAULT_PADDING = [48, 48];

/**
 * Fits the map viewport when route coordinates or stops change.
 */
const MapFitBounds = ({ positions, padding = DEFAULT_PADDING }) => {
  const map = useMap();

  useEffect(() => {
    if (!positions?.length) return;
    map.fitBounds(positions, { padding });
  }, [map, positions, padding]);

  return null;
};

export default MapFitBounds;
