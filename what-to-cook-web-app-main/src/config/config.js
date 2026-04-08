// API configuration
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

// Edamam API configuration
export const EDAMAM_API_URL = 'https://api.edamam.com/api/recipes/v2';
export const EDAMAM_APP_ID = import.meta.env.VITE_EDAMAM_APP_ID;
export const EDAMAM_APP_KEY = import.meta.env.VITE_EDAMAM_APP_KEY;

// Recipe of the day storage key
export const RECIPE_OF_DAY_KEY = 'recipe-of-day';
export const RECIPE_OF_DAY_TIMESTAMP = 'recipe-of-day-timestamp';
