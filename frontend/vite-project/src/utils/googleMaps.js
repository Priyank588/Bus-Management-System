export function loadGoogleMaps(apiKey) {
  return new Promise((resolve, reject) => {
    if (!apiKey) {
      reject(
        new Error(
          "Google Maps API key is not set. Set REACT_APP_GOOGLE_MAPS_API_KEY in .env"
        )
      );
      return;
    }

    if (window.google && window.google.maps) {
      resolve(window.google);
      return;
    }

    const existing = document.getElementById("google-maps-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google));
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Google Maps script"))
      );
      return;
    }

    // guard for Google Maps authentication failures: set a global callback
    let authFailed = false;
    const previousGmAuthFailure = window.gm_authFailure;
    window.gm_authFailure = function () {
      authFailed = true;
      // cleanup and reject
      cleanup();
      reject(
        new Error(
          "Google Maps authentication failed: Invalid API key or restricted referrer"
        )
      );
    };

    const cleanup = () => {
      try {
        if (window.gm_authFailure === window.gm_authFailure)
          delete window.gm_authFailure;
      } catch (e) {}
      if (previousGmAuthFailure) window.gm_authFailure = previousGmAuthFailure;
    };

    const script = document.createElement("script");
    script.id = "google-maps-script";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=geometry`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      // if the API reported an auth failure it would have invoked gm_authFailure
      if (authFailed) return; // gm_authFailure already rejected
      cleanup();
      resolve(window.google);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("Failed to load Google Maps script"));
    };

    // safety timeout: if neither onload nor gm_authFailure happen in X seconds, reject
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error("Timed out loading Google Maps script"));
    }, 15000);

    // wrap resolve/reject so we clear timeout
    const origResolve = resolve;
    const origReject = reject;
    resolve = (val) => {
      clearTimeout(timeout);
      origResolve(val);
    };
    reject = (err) => {
      clearTimeout(timeout);
      origReject(err);
    };

    document.head.appendChild(script);
  });
}
