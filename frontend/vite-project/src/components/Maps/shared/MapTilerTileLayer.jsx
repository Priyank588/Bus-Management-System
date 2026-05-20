import React from "react";
import { TileLayer } from "react-leaflet";
import { getTileLayerOptions } from "../../../services/maptiler";
import { MAPTILER_STYLE } from "../../../config/mapConfig";

/**
 * Switchable base map: MapTiler (streets / satellite / hybrid) or OSM detail.
 */
const MapTilerTileLayer = ({ style = MAPTILER_STYLE }) => {
  const opts = getTileLayerOptions(style);

  return (
    <TileLayer
      key={style}
      url={opts.url}
      attribution={opts.attribution}
      minZoom={opts.minZoom}
      maxZoom={opts.maxZoom}
      tileSize={opts.tileSize}
      zoomOffset={opts.zoomOffset}
    />
  );
};

export default MapTilerTileLayer;
