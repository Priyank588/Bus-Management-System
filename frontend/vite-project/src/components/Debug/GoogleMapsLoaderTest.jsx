import React, { useEffect, useState } from "react";
import GoogleMaps from "../../services/googleMaps";

const GoogleMapsLoaderTest = () => {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [predictions, setPredictions] = useState([]);

  useEffect(() => {
    const key = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
    if (!key) {
      setStatus("no-key");
      return;
    }

    setStatus("loading");
    GoogleMaps.load(key)
      .then(() => {
        setStatus("loaded");
      })
      .catch((err) => {
        setStatus("error");
        setError(err?.message || String(err));
      });
  }, []);

  const tryAutocomplete = async () => {
    setPredictions([]);
    try {
      const results = await GoogleMaps.autocompletePredictions("Central Park");
      setPredictions(results || []);
    } catch (err) {
      setError(err?.message || String(err));
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h3>Google Maps Loader Test</h3>
      <p>
        <b>Status:</b> {status}
      </p>
      {error && (
        <p style={{ color: "crimson" }}>
          <b>Error:</b> {error}
        </p>
      )}
      <div>
        <button onClick={tryAutocomplete} disabled={status !== "loaded"}>
          Try Autocomplete (Central Park)
        </button>
      </div>
      <div style={{ marginTop: 8 }}>
        <b>Predictions:</b>
        <ul>
          {predictions.map((p) => (
            <li key={p.place_id}>{p.description}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default GoogleMapsLoaderTest;
