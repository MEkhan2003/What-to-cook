const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { query } = require('../config/db');

// Get user's favorite recipes
router.get('/', authenticate, async (req, res) => {
    try {
        console.log('Fetching favorites for user:', req.userId);
        const selectQuery = `
            SELECT r.*, f.created_at as favorited_at
            FROM favorite_recipes f
            LEFT JOIN recipes r ON f.recipe_id = r.id
            WHERE f.user_id = ?
            ORDER BY f.created_at DESC
        `;
        const [favorites] = await query(selectQuery, [req.userId]);
        res.json(favorites);
    } catch (error) {
        console.error('Error fetching favorites:', error);
        console.error('Error details:', error.message);
        console.error('User ID:', req.userId);
        res.status(500).json({ error: 'Failed to fetch favorites: ' + error.message });
    }
});

// Add a recipe to favorites
router.post('/', authenticate, async (req, res) => {
    try {
        const { recipeId, recipe } = req.body;
        console.log('Adding recipe to favorites:', { recipeId, recipe });

        // First, ensure the recipe exists in the recipes table
        const insertRecipeQuery = `
            INSERT IGNORE INTO recipes (
                id, title, description, ingredients, instructions, 
                image_url, cooking_time, servings
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        await query(insertRecipeQuery, [
            recipeId,
            recipe.title || recipe.label || '',
            recipe.description || '',
            JSON.stringify(recipe.ingredients || recipe.ingredientLines || []),
            JSON.stringify(recipe.instructions || []),
            recipe.image_url || recipe.image || '',
            parseInt(recipe.cooking_time || recipe.totalTime || 0),
            parseInt(recipe.servings || recipe.yield || 0)
        ]);

        // Then add to favorites
        const addToFavoritesQuery = `
            INSERT INTO favorite_recipes (user_id, recipe_id)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE created_at = CURRENT_TIMESTAMP
        `;
        
        await query(addToFavoritesQuery, [req.userId, recipeId]);

        res.status(201).json({ message: 'Recipe added to favorites' });
    } catch (error) {
        console.error('Error adding to favorites:', error);
        console.error('Recipe data:', { recipeId, recipe });
        res.status(500).json({ error: 'Failed to add to favorites: ' + error.message });
    }
});

// Remove a recipe from favorites
router.delete('/:recipeId', authenticate, async (req, res) => {
    try {
        const query = `
            DELETE FROM favorite_recipes
            WHERE user_id = ? AND recipe_id = ?
        `;
        await query(query, [req.userId, req.params.recipeId]);
        res.json({ message: 'Recipe removed from favorites' });
    } catch (error) {
        console.error('Error removing from favorites:', error);
        res.status(500).json({ error: 'Failed to remove from favorites' });
    }
});

module.exports = router;
