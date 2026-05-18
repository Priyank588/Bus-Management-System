const GoogleMaps = (() => {
  let loaded = false;
  let loadingPromise = null;

  function load(apiKey) {
    if (loaded) return Promise.resolve(window.google);
    if (loadingPromise) return loadingPromise;
    if (!apiKey)
      return Promise.reject(new Error("No Google Maps API key provided"));
    loadingPromise = new Promise((resolve, reject) => {
      // If script already present, wait for window.google
      if (window.google && window.google.maps) {
        loaded = true;
        resolve(window.google);
        return;
      }

      // Prevent multiple script tags
      const existing = document.getElementById("gmaps-js-api");
      if (existing) {
        // Wait until window.google appears
        const start = Date.now();
        const wait = () => {
          if (window.google && window.google.maps) {
            loaded = true;
            resolve(window.google);
            return;
          }
          if (Date.now() - start > 15000)
            return reject(new Error("Google Maps load timeout"));
          setTimeout(wait, 100);
        };
        wait();
        return;
      }

      const script = document.createElement("script");
      script.id = "gmaps-js-api";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&language=en`;
      script.async = true;
      script.defer = true;

      let timeoutHandle = setTimeout(() => {
        timeoutHandle = null;
        reject(new Error("Google Maps load timeout"));
      }, 15000);

      script.onload = () => {
        if (timeoutHandle) clearTimeout(timeoutHandle);
        loaded = true;
        resolve(window.google);
      };
      script.onerror = (err) => {
        if (timeoutHandle) clearTimeout(timeoutHandle);
        reject(err || new Error("Google Maps script error"));
      };
      document.head.appendChild(script);
    });

    return loadingPromise;
  }

  function isLoaded() {
    return loaded && window.google && window.google.maps;
  }

  function autocompletePredictions(input, opts = {}) {
    return new Promise((resolve, reject) => {
      if (!isLoaded()) return resolve([]);
      const service = new window.google.maps.places.AutocompleteService();
      const request = {
        input,
        ...opts,
      };
      service.getPlacePredictions(request, (predictions, status) => {
        if (status !== window.google.maps.places.PlacesServiceStatus.OK) {
          return resolve([]);
        }
        resolve(predictions || []);
      });
    });
  }

  function getPlaceDetails(
    placeId,
    fields = ["geometry", "formatted_address", "name"]
  ) {
    return new Promise((resolve, reject) => {
      if (!isLoaded()) return resolve(null);
      const ps = new window.google.maps.places.PlacesService(
        document.createElement("div")
      );
      ps.getDetails({ placeId, fields }, (place, status) => {
        if (status !== window.google.maps.places.PlacesServiceStatus.OK) {
          return resolve(null);
        }
        const lat = place.geometry?.location?.lat?.() ?? null;
        const lng = place.geometry?.location?.lng?.() ?? null;
        resolve({
          place_id: place.place_id,
          display_name: place.formatted_address || place.name,
          name: place.name,
          lat,
          lon: lng,
          raw: place,
        });
      });
    });
  }

  function geocodeAddress(address) {
    return new Promise((resolve, reject) => {
      if (!isLoaded()) return resolve(null);
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address }, (results, status) => {
        if (status !== window.google.maps.GeocoderStatus.OK)
          return resolve(null);
        const r = results[0];
        const lat = r.geometry.location.lat();
        const lon = r.geometry.location.lng();
        resolve({ display_name: r.formatted_address, lat, lon, raw: r });
      });
    });
  }

  return {
    load,
    isLoaded,
    autocompletePredictions,
    getPlaceDetails,
    geocodeAddress,
  };
})();

export default GoogleMaps;
