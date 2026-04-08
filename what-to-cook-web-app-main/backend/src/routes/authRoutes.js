const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Register new user
router.post('/register', authController.register);

// Login user
router.post('/login', authController.login);

// Get user profile (protected route)
router.get('/profile', authMiddleware.authenticate, authController.getProfile);

// Save recipe (protected route)
router.post('/recipes/save', authMiddleware.authenticate, authController.saveRecipe);

// Remove recipe (protected route)
router.delete('/recipes/save/:recipeId', authMiddleware.authenticate, authController.removeRecipe);

module.exports = router; 