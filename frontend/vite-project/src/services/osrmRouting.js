/**
 * OSRM Routing Service
 * 
 * OSRM (Open Source Routing Machine) is a FREE routing engine
 * that calculates actual road routes between coordinates.
 * 
 * How it works:
 * 1. Takes start and end coordinates (lat, lng)
 * 2. Sends request to OSRM public API
 * 3. Returns actual road path as array of coordinates
 * 4. We draw this path on map using Polyline
 * 
 * IMPORTANT: OSRM uses [longitude, latitude] format
 * But Leaflet uses [latitude, longitude] format
 * So we need to convert!
 */

import axios from 'axios';

const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';

/**
 * Get route between two points
 * @param {Object} start - Starting point {lat, lng}
 * @param {Object} end - Ending point {lat, lng}
 * @param {Array} waypoints - Optional intermediate points [{lat, lng}, ...]
 * @returns {Promise<Object>} Route data with coordinates, distance, duration
 */
export const getRoute = async (start, end, waypoints = []) => {
  try {
    // Validate inputs
    if (!start || !start.lat || !start.lng) {
      throw new Error('Invalid start coordinates');
    }
    if (!end || !end.lat || !end.lng) {
      throw new Error('Invalid end coordinates');
    }

    // Build coordinates string
    // Format: lng,lat;lng,lat;lng,lat
    // IMPORTANT: OSRM uses [lng, lat] NOT [lat, lng]!
    let coordinates = `${start.lng},${start.lat}`;
    
    // Add waypoints if provided
    if (waypoints && waypoints.length > 0) {
      waypoints.forEach(point => {
        if (point.lat && point.lng) {
          coordinates += `;${point.lng},${point.lat}`;
        }
      });
    }
    
    // Add end point
    coordinates += `;${end.lng},${end.lat}`;

    // Build API URL
    const url = `${OSRM_BASE_URL}/${coordinates}`;
    
    // API parameters
    const params = {
      overview: 'full',        // Get full route geometry
      geometries: 'geojson',   // Return as GeoJSON format
      steps: false,            // Don't need turn-by-turn directions
      alternatives: false,     // Just get best route
    };

    console.log('🚗 Fetching route from OSRM:', url);

    // Make API request
    const response = await axios.get(url, { params });

    // Check if route was found
    if (!response.data || !response.data.routes || response.data.routes.length === 0) {
      throw new Error('No route found between these points');
    }

    const route = response.data.routes[0];

    // Extract route coordinates
    // OSRM returns: [[lng, lat], [lng, lat], ...]
    // We need to convert to: [[lat, lng], [lat, lng], ...] for Leaflet
    const osrmCoordinates = route.geometry.coordinates;
    
    // Convert [lng, lat] to [lat, lng]
    const leafletCoordinates = osrmCoordinates.map(coord => [coord[1], coord[0]]);

    // Calculate distance in kilometers
    const distanceKm = (route.distance / 1000).toFixed(2);
    
    // Calculate duration in minutes
    const durationMin = Math.round(route.duration / 60);

    console.log('✅ Route fetched successfully:', {
      points: leafletCoordinates.length,
      distance: `${distanceKm} km`,
      duration: `${durationMin} min`
    });

    return {
      success: true,
      coordinates: leafletCoordinates,  // Array of [lat, lng] for Leaflet
      distance: distanceKm,              // Distance in km
      duration: durationMin,             // Duration in minutes
      rawRoute: route,                   // Full OSRM response
    };

  } catch (error) {
    console.error('❌ OSRM routing error:', error);
    
    // Return error with fallback to straight line
    return {
      success: false,
      error: error.message || 'Failed to fetch route',
      coordinates: [[start.lat, start.lng], [end.lat, end.lng]], // Fallback: straight line
      distance: null,
      duration: null,
    };
  }
};

/**
 * Get route for multiple stops (like a bus route)
 * @param {Array} stops - Array of stops [{lat, lng}, {lat, lng}, ...]
 * @returns {Promise<Object>} Complete route data
 */
export const getMultiStopRoute = async (stops) => {
  try {
    if (!stops || stops.length < 2) {
      throw new Error('Need at least 2 stops to create a route');
    }

    // For multiple stops, we use all intermediate stops as waypoints
    const start = stops[0];
    const end = stops[stops.length - 1];
    const waypoints = stops.slice(1, -1); // All stops except first and last

    return await getRoute(start, end, waypoints);

  } catch (error) {
    console.error('❌ Multi-stop routing error:', error);
    return {
      success: false,
      error: error.message,
      coordinates: stops.map(stop => [stop.lat, stop.lng]), // Fallback: connect all points
      distance: null,
      duration: null,
    };
  }
};

/**
 * Calculate straight-line distance between two points (fallback)
 * Uses Haversine formula
 * @param {Object} point1 - {lat, lng}
 * @param {Object} point2 - {lat, lng}
 * @returns {number} Distance in kilometers
 */
export const calculateDistance = (point1, point2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(point2.lat - point1.lat);
  const dLng = toRad(point2.lng - point1.lng);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(point1.lat)) * Math.cos(toRad(point2.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance.toFixed(2);
};

const toRad = (degrees) => {
  return degrees * (Math.PI / 180);
};

const osrmService = {
  getRoute,
  getMultiStopRoute,
  calculateDistance,
};

export default osrmService;
