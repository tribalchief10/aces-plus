/** Set `VITE_GOOGLE_MAPS_API_KEY` or `GOOGLE_MAPS_API_KEY` in repo-root `.env.local` (vite.config merges both). */
export const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
/** Required for AdvancedMarker; create in Google Cloud → Map Management → Map ID. */
export const MAPS_MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID || '';
