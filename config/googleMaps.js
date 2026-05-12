export const GOOGLE_MAPS_API_KEY = 'AIzaSyBprx4zvzlxsxacbHKygX57Fu0sv4Ut3iA';

export const isGoogleMapsApiKeyConfigured = () => (
  typeof GOOGLE_MAPS_API_KEY === 'string'
  && GOOGLE_MAPS_API_KEY.trim().length > 0
  && !GOOGLE_MAPS_API_KEY.includes('YOUR_')
);
