const pool = require('../config/db');
const { verifyToken } = require('../services/authService');

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    // User is already attached to req by the auth middleware
    res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while getting profile'
    });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, username, email } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!name && !username && !email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update'
      });
    }

    // Check if email already exists (if updating email)
    if (email && email !== req.user.email) {
      const [emailCheck] = await pool.query(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, userId]
      );

      if (emailCheck.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
    }

    // Check if username already exists (if updating username)
    if (username && username !== req.user.username) {
      const [usernameCheck] = await pool.query(
        'SELECT id FROM users WHERE username = ? AND id != ?',
        [username, userId]
      );

      if (usernameCheck.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Username already in use'
        });
      }
    }

    // Build update query dynamically
    let updateFields = [];
    let queryParams = [];

    if (name) {
      updateFields.push('name = ?');
      queryParams.push(name);
    }

    if (username) {
      updateFields.push('username = ?');
      queryParams.push(username);
    }

    if (email) {
      updateFields.push('email = ?');
      queryParams.push(email);
    }

    // Add updated_at and userId
    updateFields.push('updated_at = NOW()');
    queryParams.push(userId);

    // Update user
    await pool.query(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      queryParams
    );

    // Get updated user
    const [users] = await pool.query(
      'SELECT id, name, email, username, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: users[0]
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating profile'
    });
  }
};

// Save recipe
exports.saveRecipe = async (req, res) => {
  try {
    const { recipe } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!recipe || !recipe.uri) {
      return res.status(400).json({
        success: false,
        message: 'Recipe data is required'
      });
    }

    // Check if recipe is already saved
    const [existingRecipe] = await pool.query(
      'SELECT id FROM saved_recipes WHERE user_id = ? AND recipe_id = ?',
      [userId, recipe.uri]
    );

    if (existingRecipe.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Recipe already saved'
      });
    }

    // Save recipe
    await pool.query(
      'INSERT INTO saved_recipes (user_id, recipe_id, recipe_data, saved_at) VALUES (?, ?, ?, NOW())',
      [userId, recipe.uri, JSON.stringify(recipe)]
    );

    // Get all saved recipes for user
    const [savedRecipes] = await pool.query(
      'SELECT recipe_id, recipe_data, saved_at FROM saved_recipes WHERE user_id = ? ORDER BY saved_at DESC',
      [userId]
    );

    // Parse recipe data
    const recipes = savedRecipes.map(recipe => ({
      uri: recipe.recipe_id,
      ...JSON.parse(recipe.recipe_data),
      savedAt: recipe.saved_at
    }));

    // Get updated user
    const [users] = await pool.query(
      'SELECT id, name, email, username, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );

    const user = {
      ...users[0],
      savedRecipes: recipes
    };

    res.status(200).json({
      success: true,
      message: 'Recipe saved successfully',
      user
    });
  } catch (error) {
    console.error('Error saving recipe:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while saving recipe'
    });
  }
};

// Get saved recipes
exports.getSavedRecipes = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all saved recipes for user
    const [savedRecipes] = await pool.query(
      'SELECT recipe_id, recipe_data, saved_at FROM saved_recipes WHERE user_id = ? ORDER BY saved_at DESC',
      [userId]
    );

    // Parse recipe data
    const recipes = savedRecipes.map(recipe => ({
      uri: recipe.recipe_id,
      ...JSON.parse(recipe.recipe_data),
      savedAt: recipe.saved_at
    }));

    res.status(200).json({
      success: true,
      recipes
    });
  } catch (error) {
    console.error('Error getting saved recipes:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while getting saved recipes'
    });
  }
};

// Remove saved recipe
exports.removeRecipe = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const userId = req.user.id;

    // Validate input
    if (!recipeId) {
      return res.status(400).json({
        success: false,
        message: 'Recipe ID is required'
      });
    }

    // Delete recipe
    const [result] = await pool.query(
      'DELETE FROM saved_recipes WHERE user_id = ? AND recipe_id = ?',
      [userId, recipeId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found or already removed'
      });
    }

    // Get all saved recipes for user
    const [savedRecipes] = await pool.query(
      'SELECT recipe_id, recipe_data, saved_at FROM saved_recipes WHERE user_id = ? ORDER BY saved_at DESC',
      [userId]
    );

    // Parse recipe data
    const recipes = savedRecipes.map(recipe => ({
      uri: recipe.recipe_id,
      ...JSON.parse(recipe.recipe_data),
      savedAt: recipe.saved_at
    }));

    // Get updated user
    const [users] = await pool.query(
      'SELECT id, name, email, username, created_at, updated_at FROM users WHERE id = ?',
      [userId]
    );

    const user = {
      ...users[0],
      savedRecipes: recipes
    };

    res.status(200).json({
      success: true,
      message: 'Recipe removed successfully',
      user
    });
  } catch (error) {
    console.error('Error removing recipe:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing recipe'
    });
  }
}; 