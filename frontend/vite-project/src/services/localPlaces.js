/**
 * Local Places Service
 * Uses local JSON data for autocomplete
 * No API calls needed - instant, offline, free!
 */

import placesData from '../data/places.json';

const LocalPlacesService = (() => {
  /**
   * Search places from local data
   * @param {string} query - Search query
   * @param {object} options - Additional options
   * @returns {Array} Array of matching places
   */
  function search(query, options = {}) {
    if (!query || query.length < 1) {
      return [];
    }

    const limit = options.limit || 8;
    const searchTerm = query.toLowerCase().trim();

    // Filter places that match the search term
    const results = placesData
      .filter(place => 
        place.placeName.toLowerCase().includes(searchTerm)
      )
      .slice(0, limit)
      .map(place => ({
        display_name: place.placeName,
        name: place.placeName,
        lat: place.latitude,
        lon: place.longitude,
        place_id: `local_${place.latitude}_${place.longitude}`,
        raw: place
      }));

    return results;
  }

  /**
   * Get exact place by name
   * @param {string} placeName - Exact place name
   * @returns {object|null} Place object or null
   */
  function getByName(placeName) {
    const place = placesData.find(p => 
      p.placeName.toLowerCase() === placeName.toLowerCase()
    );

    if (!place) return null;

    return {
      display_name: place.placeName,
      name: place.placeName,
      lat: place.latitude,
      lon: place.longitude,
      place_id: `local_${place.latitude}_${place.longitude}`,
      raw: place
    };
  }

  /**
   * Get all places
   * @returns {Array} All places
   */
  function getAll() {
    return placesData.map(place => ({
      display_name: place.placeName,
      name: place.placeName,
      lat: place.latitude,
      lon: place.longitude,
      place_id: `local_${place.latitude}_${place.longitude}`,
      raw: place
    }));
  }

  /**
   * Get total count of places
   * @returns {number} Total places count
   */
  function count() {
    return placesData.length;
  }

  return {
    search,
    getByName,
    getAll,
    count
  };
})();

export default LocalPlacesService;
