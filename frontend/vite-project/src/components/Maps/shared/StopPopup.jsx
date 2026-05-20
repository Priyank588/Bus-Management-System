import React from "react";

const StopPopup = ({ stop, index }) => {
  const typeLabel =
    stop.type === "start"
      ? "Start"
      : stop.type === "end"
        ? "End"
        : `Bus stop ${index}`;

  return (
    <div className="map-popup">
      <strong>{stop.name}</strong>
      <br />
      <span>{typeLabel}</span>
      {stop.arrivalTime && (
        <>
          <br />
          <span>Arrival: {stop.arrivalTime}</span>
        </>
      )}
    </div>
  );
};

export default StopPopup;
