import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { API_URL } from '../config/config';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const { user } = useAuth();

  // Load favorites from database when user logs in
  useEffect(() => {
    const loadFavorites = async () => {
      if (user && user.token) {
        try {
          console.log('Loading favorites with token:', user.token);
          const response = await axios.get(`${API_URL}/api/favorites`, {
            headers: { Authorization: `Bearer ${user.token}` }
          });

          if (!response.data) {
            console.error('No data received from favorites API');
            setFavorites([]);
            return;
          }

          const favoritesData = Array.isArray(response.data) ? response.data : [];
          console.log('Loaded favorites:', favoritesData);
          setFavorites(favoritesData);
        } catch (error) {
          console.error('Error loading favorites:', error);
          setFavorites([]); // Reset to empty array on error
        }
      } else {
        setFavorites([]); // Reset when user logs out
      }
    };
    loadFavorites();
  }, [user]);

  // Add a recipe to favorites
  const addFavorite = async (recipe) => {
    if (!user) return;
    try {
      if (!recipe) {
        console.error('No recipe provided to addFavorite');
        return;
      }

      // Extract recipe ID from URI or use the recipe ID directly
      const recipeId = recipe.uri 
        ? recipe.uri.split('#recipe_')[1] 
        : (recipe.id || recipe.recipe_id);

      if (!recipeId) {
        console.error('No recipe ID found in recipe object:', recipe);
        return;
      }

      console.log('Adding favorite recipe:', { recipeId, recipe });

      const recipeData = {
        id: recipeId,
        title: recipe.label || recipe.title || '',
        description: recipe.summary || '',
        ingredients: recipe.ingredientLines || recipe.ingredients || [],
        instructions: recipe.instructions || [],
        image_url: recipe.image || recipe.imageUrl || '',
        cooking_time: recipe.totalTime || 0,
        servings: recipe.yield || recipe.servings || 0,
        url: recipe.url || '',
        cuisineType: recipe.cuisineType || [],
        healthLabels: recipe.healthLabels || []
      };

      await axios.post(
        `${API_URL}/api/favorites`,
        { 
          recipeId,
          recipe: recipeData
        },
        { headers: { Authorization: `Bearer ${user.token}` }}
      );
      
      // Update local state immediately for better UX
      setFavorites(prevFavorites => [...prevFavorites, { ...recipeData, recipe_id: recipeId }]);
    } catch (error) {
      console.error('Error adding favorite:', error);
    }
  };

  // Remove a recipe from favorites
  const removeFavorite = async (recipe) => {
    if (!user) return;
    try {
      if (!recipe) {
        console.error('No recipe provided to removeFavorite');
        return;
      }

      const recipeId = recipe.uri 
        ? recipe.uri.split('#recipe_')[1] 
        : (recipe.id || recipe.recipe_id);

      if (!recipeId) {
        console.error('No recipe ID found in recipe object:', recipe);
        return;
      }

      console.log('Removing favorite with ID:', recipeId);
      
      await axios.delete(
        `${API_URL}/api/favorites/${recipeId}`,
        { headers: { Authorization: `Bearer ${user.token}` }}
      );
      
      // Update local state immediately for better UX
      setFavorites(prevFavorites => prevFavorites.filter(fav => fav.id !== recipeId && fav.recipe_id !== recipeId));
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  // Check if a recipe is in favorites
  const isFavorite = (recipe) => {
    if (!recipe) return false;
    const recipeId = recipe.uri ? recipe.uri.split('#recipe_')[1] : recipe.id;
    return favorites.some(fav => 
      fav.id === recipeId || 
      fav.recipe_id === recipeId ||
      (fav.url && fav.url === recipe.url)
    );
  };

  // Get all favorites
  const getFavorites = () => {
    return favorites;
  };

  return (
    <FavoritesContext.Provider value={{ 
      favorites, 
      addFavorite, 
      removeFavorite, 
      isFavorite,
      getFavorites
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};

// Custom hook to use the favorites context
export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};

export default FavoritesContext; 