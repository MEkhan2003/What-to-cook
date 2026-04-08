import axios from 'axios'

// Edamam API credentials
const APP_ID = '7c7cd4bd'
const APP_KEY = '545204c90ab3de54ab8d84cd5aaba9dc'

// Track API calls to detect rate limiting
let apiCallCount = 0;
let lastResetTime = Date.now();
const MAX_CALLS_PER_MINUTE = 10; // Edamam has a limit of ~10 calls per minute for free tier

// Create API instance
const api = axios.create({
  baseURL: 'https://api.edamam.com/api/recipes/v2',
})

// Function to get a specific recipe by ID
export const getRecipe = async (recipeId) => {
  try {
    console.log('Fetching recipe:', recipeId);
    const response = await api.get(`/${recipeId}`, {
      params: {
        type: 'public',
        app_id: APP_ID,
        app_key: APP_KEY,
      }
    });
    console.log('Recipe fetch response:', response.data);
    return response.data.recipe;
  } catch (error) {
    console.error('Error fetching recipe:', error);
    throw error;
  }
};

// Add response interceptor for debugging
api.interceptors.response.use(
  response => {
    console.log('API Response Status:', response.status);
    return response;
  },
  error => {
    // Log detailed error information for debugging
    console.error('API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      message: error.message,
      data: error.response?.data
    });
    return Promise.reject(error);
  }
);

// Debug function to test API connectivity
export const testApiConnection = async () => {
  try {
    const response = await api.get('', {
      params: {
        type: 'public',
        q: 'pasta',
        app_id: APP_ID,
        app_key: APP_KEY,
        field: ['label'],
        random: true,
        _: Date.now() // Cache buster
      },
      paramsSerializer: {
        indexes: null // Needed for arrays in params
      }
    });
    console.log('API test successful:', response.status);
    return true;
  } catch (error) {
    console.error('API test failed:', error.message);
    return false;
  }
};

// Check if we're likely to hit rate limits
const checkRateLimit = () => {
  // Reset counter if a minute has passed
  if (Date.now() - lastResetTime > 60000) {
    apiCallCount = 0;
    lastResetTime = Date.now();
  }
  
  // Increment count
  apiCallCount++;
  
  // Check if we're over the limit
  if (apiCallCount > MAX_CALLS_PER_MINUTE) {
    throw new Error('API usage limits exceeded. Please try again later.');
  }
};

// Helper function to transform MealDB meal to our app's recipe format
const transformMealToRecipe = (meal) => {
  // Extract ingredients and measures (MealDB stores them as separate properties)
  const ingredientLines = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    
    if (ingredient && ingredient.trim() !== '') {
      ingredientLines.push(`${measure ? measure.trim() + ' ' : ''}${ingredient.trim()}`);
    }
  }
  
  // Extract health labels from meal tags
  const healthLabels = [];
  if (meal.strTags) {
    const tags = meal.strTags.split(',');
    if (tags.some(tag => tag.toLowerCase().includes('vegetarian'))) healthLabels.push('Vegetarian');
    if (tags.some(tag => tag.toLowerCase().includes('vegan'))) healthLabels.push('Vegan');
    if (tags.some(tag => tag.toLowerCase().includes('gluten'))) healthLabels.push('Gluten-Free');
  }
  
  return {
    label: meal.strMeal,
    image: meal.strMealThumb,
    url: meal.strSource || `https://www.themealdb.com/meal/${meal.idMeal}`,
    healthLabels: healthLabels,
    cuisineType: [meal.strArea?.toLowerCase() || 'various'],
    mealType: getMealTypeFromCategory(meal.strCategory),
    calories: 0, // TheMealDB doesn't provide calorie information
    totalTime: 30, // TheMealDB doesn't provide prep time, using default
    ingredientLines: ingredientLines
  };
};

// Helper function to determine meal type from category
function getMealTypeFromCategory(category) {
  if (!category) return ['dinner'];
  
  category = category.toLowerCase();
  
  if (category.includes('breakfast')) return ['breakfast'];
  if (category.includes('dessert')) return ['dessert'];
  if (category.includes('starter') || category.includes('appetizer')) return ['lunch'];
  if (category.includes('side')) return ['side'];
  
  // Default to dinner for most categories like main dish, beef, chicken, etc.
  return ['dinner'];
}

// Helper function to get fallback search term
const getFallbackSearchTerm = (query) => {
  // Extract main ingredient or keyword
  const words = query.toLowerCase().split(/\s+/);
  
  // Common ingredients to try
  const commonIngredients = ['chicken', 'beef', 'pasta', 'pork', 'fish', 'rice', 'potato', 'egg'];
  
  // Find if any of the words match common ingredients
  for (const word of words) {
    if (commonIngredients.includes(word)) {
      return word;
    }
  }
  
  // Try to find any non-trivial word (not 'and', 'with', etc.)
  const stopWords = ['and', 'with', 'the', 'or', 'some', 'few', 'recipe', 'recipes', 'cook', 'cooking', 'food', 'meal', 'dish'];
  for (const word of words) {
    if (word.length > 3 && !stopWords.includes(word)) {
      return word;
    }
  }
  
  // Last resort - return first word or default to chicken
  return words[0] || 'chicken';
};

export const searchRecipes = async (query, preferences = {}) => {
  try {
    // Check rate limits before making the call
    checkRateLimit();
    
    const params = {
      type: 'public',
      q: query,
      app_id: APP_ID,
      app_key: APP_KEY,
      field: [
        'image',
        'label',
        'source',
        'url',
        'yield',
        'dietLabels',
        'healthLabels',
        'cautions',
        'ingredientLines',
        'calories',
        'totalTime',
        'cuisineType',
        'mealType'
      ],
      // Increase the number of results returned by the API
      from: 0,
      to: 100 // Request up to 100 results instead of the default (usually 10 or 20)
    }

    // Add dietary preferences if they exist
    const savedPrefs = localStorage.getItem('dietary-preferences')
    if (savedPrefs) {
      const dietaryPreferences = JSON.parse(savedPrefs)
      Object.entries(dietaryPreferences).forEach(([key, value]) => {
        if (value) {
          // Convert camelCase to kebab-case and add as health label
          const healthLabel = key.replace(/([A-Z])/g, '-$1').toLowerCase()
          if (!params.health) params.health = []
          params.health.push(healthLabel)
        }
      })
    }

    const response = await api.get('', {
      params: params,
      paramsSerializer: {
        indexes: null // Needed for arrays in params
      }
    })

    if (!response.data || !response.data.hits) {
      throw new Error('No recipes found')
    }

    return response.data
  } catch (error) {
    console.error('API Error:', error.response || error)
    
    // Handle specific API errors
    if (error.response?.status === 429) {
      throw new Error('API usage limits exceeded. Please try again later.');
    }
    
    // Check for other limit-related errors
    if (
      error.message.includes('limit') || 
      error.message.includes('exceed') ||
      error.response?.data?.message?.includes('limit') ||
      error.response?.data?.message?.includes('exceed')
    ) {
      throw new Error('API usage limits exceeded. Please try again later.');
    }
    
    throw new Error(
      error.response?.data?.message || 
      'Failed to fetch recipes. Please try again.'
    )
  }
}

export const getRandomRecipe = async () => {
  const keywords = [
    'chicken', 'beef', 'rice', 'pasta', 'fish', 'vegetable',
    'salad', 'soup', 'breakfast', 'dessert'
  ]
  const randomKeyword = keywords[Math.floor(Math.random() * keywords.length)]
  return searchRecipes(randomKeyword)
} 