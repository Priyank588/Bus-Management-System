// Calculate distance between two coordinates (Haversine formula)
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (degrees) => {
  return degrees * (Math.PI / 180);
};

// Calculate ETA based on distance and average speed
export const calculateETA = (distance, speed) => {
  if (speed === 0) return 'N/A';
  const hours = distance / speed;
  const minutes = Math.round(hours * 60);
  return `${minutes} min`;
};

// Format time
export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Format date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Find nearest stop
export const findNearestStop = (currentLocation, stops) => {
  if (!stops || stops.length === 0) return null;
  
  let nearestStop = stops[0];
  let minDistance = calculateDistance(
    currentLocation.lat,
    currentLocation.lng,
    stops[0].coordinates.lat,
    stops[0].coordinates.lng
  );

  stops.forEach(stop => {
    const distance = calculateDistance(
      currentLocation.lat,
      currentLocation.lng,
      stop.coordinates.lat,
      stop.coordinates.lng
    );
    if (distance < minDistance) {
      minDistance = distance;
      nearestStop = stop;
    }
  });

  return { stop: nearestStop, distance: minDistance };
};