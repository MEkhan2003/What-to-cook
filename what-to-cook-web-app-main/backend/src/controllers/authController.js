const authService = require('../services/authService');

// Register a new user
exports.register = async (req, res) => {
  try {
    console.log('==== START REGISTRATION ====');
    console.log('Registration request received:', req.body);
    const { email, password, username, name } = req.body;
    
    // Validate input
    if (!email || !password) {
      console.log('Validation failed: missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    if (!username) {
      console.log('Validation failed: missing username');
      return res.status(400).json({ message: 'Username is required' });
    }
    
    console.log('Input validation passed');
    console.log('Attempting to register user:', { email, username });
    
    // Register user using authService
    console.log('Calling authService.register...');
    const { user, token } = await authService.register({ email, password, username, name });
    console.log('User registration successful:', { userId: user.id, email: user.email });
    console.log('Token generated and verified successfully');
    
    res.status(201).json({
      message: 'User registered successfully',
      user,
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    
    if (error.message === 'User with this email already exists') {
      return res.status(400).json({ message: error.message });
    }
    
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    console.log('Login request received:', { email: req.body.email });
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      console.log('Login validation failed: missing email or password');
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    console.log('Login validation passed, attempting to login user');
    // Login user using authService
    const { user, token } = await authService.login(email, password);
    
    res.status(200).json({
      message: 'Login successful',
      user,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    
    if (error.message === 'Invalid email or password') {
      return res.status(401).json({ message: error.message });
    }
    
    res.status(500).json({ message: 'Server error during login' });
  }
};

// Get user profile
exports.getProfile = async (req, res) => {
  try {
    // User is already attached to req by auth middleware
    const user = await authService.getUserById(req.userId);
    res.status(200).json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Save recipe
exports.saveRecipe = async (req, res) => {
  try {
    const { recipe } = req.body;
    
    if (!recipe) {
      return res.status(400).json({ message: 'Recipe data is required' });
    }
    
    const user = await authService.saveRecipe(req.userId, recipe);
    
    res.status(200).json({
      message: 'Recipe saved successfully',
      user
    });
  } catch (error) {
    console.error('Save recipe error:', error);
    res.status(500).json({ message: 'Server error while saving recipe' });
  }
};

// Remove recipe
exports.removeRecipe = async (req, res) => {
  try {
    const { recipeId } = req.params;
    
    if (!recipeId) {
      return res.status(400).json({ message: 'Recipe ID is required' });
    }
    
    const user = await authService.removeRecipe(req.userId, recipeId);
    
    res.status(200).json({
      message: 'Recipe removed successfully',
      user
    });
  } catch (error) {
    console.error('Remove recipe error:', error);
    res.status(500).json({ message: 'Server error while removing recipe' });
  }
}; 