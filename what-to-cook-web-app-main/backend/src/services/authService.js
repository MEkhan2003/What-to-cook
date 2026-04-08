const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

// Initialize default users if there are none
const initializeDefaultUsers = async () => {
  try {
    // Check if any users exist
    const [users] = await query('SELECT COUNT(*) as count FROM users');
    
    if (users[0].count === 0) {
      // Create a default test user with hashed password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash('password123', saltRounds);
      
      await query(
        'INSERT INTO users (email, username, password) VALUES (?, ?, ?)',
        ['test@example.com', 'testuser', hashedPassword]
      );
      
      console.log('Default test user created: test@example.com / password123');
    }
  } catch (error) {
    console.error('Error initializing default users:', error);
  }
};

// Call initialization function when database is ready
setTimeout(initializeDefaultUsers, 2000);

// Register a new user
exports.register = async (userData) => {
  const { email, password, username } = userData;
  
  try {
    console.log('==== AUTH SERVICE START ====');
    console.log('AuthService: Starting registration process for:', { email, username });
    
    // Validate input parameters
    if (!email || !username || !password) {
      console.error('AuthService: Missing required parameters:', {
        hasEmail: !!email,
        hasUsername: !!username,
        hasPassword: !!password
      });
      throw new Error('Missing required registration parameters');
    }
    
    // Check if user already exists
    console.log('AuthService: Checking for existing users...');
    const [existingUsers] = await query(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [email, username]
    );
    console.log('AuthService: Existing users check result:', existingUsers);
    
    // Log the actual SQL query
    console.log('SQL Query:', 'SELECT * FROM users WHERE email = ? OR username = ?');
    console.log('Query parameters:', [email, username]);
    
    if (existingUsers.length > 0) {
      throw new Error('User with this email or username already exists');
    }
    
    // Hash password
    console.log('AuthService: Starting password hashing...');
    const saltRounds = 10;
    let hashedPassword;
    try {
      hashedPassword = await bcrypt.hash(password, saltRounds);
      console.log('AuthService: Password hashed successfully');
    } catch (hashError) {
      console.error('AuthService: Error hashing password:', hashError);
      throw new Error('Error securing password');
    }
    
    // Insert user into database
    console.log('Inserting new user...');
    console.log('Insert Query:', 'INSERT INTO users (email, username, password) VALUES (?, ?, ?)');
    console.log('Insert parameters:', [email, username, 'HASHED_PASSWORD']);
    const [result] = await query(
      'INSERT INTO users (email, username, password) VALUES (?, ?, ?)',
      [email, username, hashedPassword]
    );
    console.log('User inserted, result:', result);
    console.log('==== AUTH SERVICE COMPLETE ====');
    
    // Get the created user's information
    console.log('Fetching created user info...');
    const [users] = await query(
      'SELECT id, email, username, created_at FROM users WHERE id = ?',
      [result.insertId]
    );
    
    if (!users || users.length === 0) {
      console.error('User was not found after creation');
      throw new Error('Failed to create user account');
    }
    
    const user = users[0];
    console.log('Created user:', user);
    
    // Generate authentication token
    const token = exports.generateToken(user.id);
    const verifiedToken = exports.verifyToken(token);
    
    return {
      user,
      token
    };
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

// Login user
exports.login = async (email, password) => {
  try {
    console.log('AuthService: Attempting login for email:', email);
    // Find user by email
    const [users] = await query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    console.log('AuthService: Database query result:', { userFound: users.length > 0 });
    
    if (users.length === 0) {
      throw new Error('Invalid email or password');
    }
    
    const user = users[0];
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }
    
    // Generate JWT token
    const token = exports.generateToken(user.id);
    
    // Return user info (without password) and token
    const userInfo = {
      id: user.id,
      email: user.email,
      username: user.username
    };
    
    return { user: userInfo, token };
  } catch (error) {
    throw error;
  }
};

// Generate JWT token
exports.generateToken = (userId) => {
  try {
    const token = jwt.sign(
      { userId },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
    console.log('Token generated successfully for user:', userId);
    return token;
  } catch (error) {
    console.error('Error generating token:', error);
    throw new Error('Failed to generate authentication token');
  }
};

// Verify token
exports.verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
    return decoded;
  } catch (error) {
    throw new Error('Invalid token');
  }
};

// Get user by ID
exports.getUserById = async (userId) => {
  try {
    // Find user by ID
    const [users] = await query(
      'SELECT id, email, username, created_at FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      throw new Error('User not found');
    }
    
    return users[0];
  } catch (error) {
    throw error;
  }
};

// Save a recipe
exports.saveRecipe = async (userId, recipe) => {
  try {
    // Check if user exists
    const [users] = await query(
      'SELECT id FROM users WHERE id = ?',
      [userId]
    );
    
    if (users.length === 0) {
      throw new Error('User not found');
    }
    
    // Save recipe
    await query(
      'INSERT INTO favorite_recipes (user_id, recipe_id) VALUES (?, ?)',
      [userId, recipe.id]
    );
    
    return await this.getUserById(userId);
  } catch (error) {
    throw error;
  }
};

// Remove a recipe
exports.removeRecipe = async (userId, recipeId) => {
  try {
    // Remove recipe from favorites
    await query(
      'DELETE FROM favorite_recipes WHERE user_id = ? AND recipe_id = ?',
      [userId, recipeId]
    );
    
    return await this.getUserById(userId);
  } catch (error) {
    throw error;
  }
};