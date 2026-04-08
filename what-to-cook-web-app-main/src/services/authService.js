// Simple authentication service with localStorage

import { API_URL } from '../config/config';

// API endpoint
const AUTH_URL = `${API_URL}/api/auth`;

// Local authentication mode - set this to false to use backend server
const USE_LOCAL_AUTH = false;

// User storage key
const USER_STORAGE_KEY = 'recipe_finder_user';
const USERS_DB_KEY = 'recipe_finder_users_db';

// Initialize default users if none exist
const initializeDefaultUsers = () => {
  const users = getUsers();
  
  // If users object is empty, create default test user
  if (Object.keys(users).length === 0) {
    const defaultUser = {
      id: '12345',
      name: 'Test User',
      email: 'test@example.com',
      username: 'testuser',
      savedRecipes: [],
      createdAt: new Date().toISOString()
    };
    
    users['test@example.com'] = defaultUser;
    saveUsers(users);
    console.log('Default test user created: test@example.com / any password will work');
  }
};

// Test backend connectivity
export const testBackendConnection = async () => {
  try {
    if (USE_LOCAL_AUTH) {
      console.log("Using local authentication mode");
      return { success: true, data: { message: "Using local authentication mode" } };
    }
    
    console.log("Testing backend connection...");
    const response = await fetch(`${API_URL}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
      mode: 'cors' // Important for CORS
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log("Backend connection successful:", data);
      return { success: true, data };
    } else {
      console.error("Backend connection failed with status:", response.status);
      return { success: false, status: response.status };
    }
  } catch (error) {
    console.error("Backend connection error:", error);
    return { success: false, error: error.message };
  }
};

// Get current user from localStorage
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  
  try {
    const user = JSON.parse(userStr);
    if (!user || !user.token) {
      localStorage.removeItem('user');
      return null;
    }
    return user;
  } catch (error) {
    console.error('Error parsing user data:', error);
    localStorage.removeItem('user');
    return null;
  }
};

// Get all registered users (local mode)
const getUsers = () => {
  const usersJson = localStorage.getItem(USERS_DB_KEY);
  if (!usersJson) return {};
  
  try {
    return JSON.parse(usersJson);
  } catch (error) {
    console.error('Error parsing users database:', error);
    return {};
  }
};

// Save users database (local mode)
const saveUsers = (users) => {
  localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
};

// Local register implementation
const localRegister = (name, email, password) => {
  // Make sure default users exist
  initializeDefaultUsers();
  
  // Get existing users
  const users = getUsers();
  
  // Check if user already exists
  if (users[email]) {
    throw new Error('User with this email already exists');
  }
  
  // Create new user
  const user = {
    id: Date.now().toString(),
    name,
    email,
    username: name,
    savedRecipes: [],
    createdAt: new Date().toISOString()
  };
  
  // Save user
  users[email] = user;
  saveUsers(users);
  
  // Generate mock token
  const token = `mock-token-${user.id}`;
  
  return { user, token };
};

// Local login implementation
const localLogin = (email, password) => {
  // Make sure default users exist
  initializeDefaultUsers();
  
  // Get users
  const users = getUsers();
  
  console.log("Available users:", Object.keys(users));
  
  // Check if user exists
  if (!users[email]) {
    throw new Error('Invalid email or password');
  }
  
  // Get user
  const user = users[email];
  
  // Generate mock token
  const token = `mock-token-${user.id}`;
  
  return { user, token };
};

// Register user
export const register = async ({ email, password, username, name }) => {
  try {
    // Use local authentication if enabled
    if (USE_LOCAL_AUTH) {
      const { user, token } = localRegister(name, email, password);
      
      // Store token in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return user;
    }
    
    console.log('Sending registration request to backend:', { email, username });
    // First test backend connection
    const test = await testBackendConnection();
    if (!test.success) {
      throw new Error('Cannot connect to the backend server. Please make sure it is running.');
    }
    
    const response = await fetch(`${AUTH_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        password,
        username,
        name
      }),
      mode: 'cors' // Important for CORS
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 400) {
        throw new Error(errorData.message || 'User with this email or username already exists');
      }
      throw new Error(errorData.message || 'Registration failed');
    }
    
    const data = await response.json();
    
    // Store token in localStorage and attach it to the user object
    localStorage.setItem('token', data.token);
    const userWithToken = { ...data.user, token: data.token };
    localStorage.setItem('user', JSON.stringify(userWithToken));
    
    return userWithToken;
  } catch (error) {
    console.error("Registration error:", error);
    throw new Error(error.message || 'Registration failed');
  }
};

// Login user
export const login = async (email, password) => {
  try {
    // Use local authentication if enabled
    if (USE_LOCAL_AUTH) {
      const { user, token } = localLogin(email, password);
      
      // Store token in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return user;
    }
    
    // First test backend connection
    const test = await testBackendConnection();
    if (!test.success) {
      throw new Error('Cannot connect to the backend server. Please make sure it is running.');
    }
    
    const response = await fetch(`${AUTH_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password }),
      mode: 'cors' // Important for CORS
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Login failed');
    }

    const loginData = await response.json();
    
    // Store token in localStorage and attach it to the user object
    localStorage.setItem('token', loginData.token);
    const userWithToken = { ...loginData.user, token: loginData.token };
    localStorage.setItem('user', JSON.stringify(userWithToken));
    
    return userWithToken;
  } catch (error) {
    console.error("Login error:", error);
    throw new Error(error.message || 'Login failed');
  }
};

// Logout user
export const logout = async () => {
  // Remove token from localStorage
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Update user
export const updateUser = async (userData) => {
  try {
    // Use local authentication if enabled
    if (USE_LOCAL_AUTH) {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        throw new Error('User not found');
      }
      
      // Get users
      const users = getUsers();
      
      // Update user data
      const updatedUser = { ...users[currentUser.email], ...userData };
      users[currentUser.email] = updatedUser;
      
      // Save users
      saveUsers(users);
      
      // Update stored user data
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      return updatedUser;
    }
    
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_URL}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(userData),
      mode: 'cors' // Important for CORS
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Profile update failed');
    }
    
    const data = await response.json();
    
    // Update stored user data
    localStorage.setItem('user', JSON.stringify(data.user));
    
    return data.user;
  } catch (error) {
    console.error("Update user error:", error);
    throw new Error(error.message || 'Profile update failed');
  }
};

// Save a recipe to user's favorites
export const saveRecipe = async (recipe) => {
  try {
    // Use local authentication if enabled
    if (USE_LOCAL_AUTH) {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        throw new Error('User not found');
      }
      
      // Get users
      const users = getUsers();
      
      // Check if recipe already saved
      const existingRecipes = users[currentUser.email].savedRecipes || [];
      if (!existingRecipes.find(r => r.uri === recipe.uri)) {
        // Add recipe to saved recipes
        users[currentUser.email].savedRecipes = [...existingRecipes, recipe];
      }
      
      // Save users
      saveUsers(users);
      
      // Update stored user data
      localStorage.setItem('user', JSON.stringify(users[currentUser.email]));
      
      return users[currentUser.email];
    }
    
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_URL}/recipes/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ recipe }),
      mode: 'cors' // Important for CORS
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to save recipe');
    }
    
    const data = await response.json();
    
    // Update stored user data
    localStorage.setItem('user', JSON.stringify(data.user));
    
    return data.user;
  } catch (error) {
    console.error("Save recipe error:", error);
    throw new Error(error.message || 'Failed to save recipe');
  }
};

// Remove a recipe from user's favorites
export const removeRecipe = async (recipeId) => {
  try {
    // Use local authentication if enabled
    if (USE_LOCAL_AUTH) {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        throw new Error('User not found');
      }
      
      // Get users
      const users = getUsers();
      
      // Check if user has saved recipes
      if (!users[currentUser.email].savedRecipes) {
        users[currentUser.email].savedRecipes = [];
      }
      
      // Remove recipe from saved recipes
      users[currentUser.email].savedRecipes = users[currentUser.email].savedRecipes.filter(
        recipe => recipe.uri !== recipeId
      );
      
      // Save users
      saveUsers(users);
      
      // Update stored user data
      localStorage.setItem('user', JSON.stringify(users[currentUser.email]));
      
      return users[currentUser.email];
    }
    
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_URL}/recipes/save/${recipeId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      mode: 'cors' // Important for CORS
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to remove recipe');
    }
    
    const data = await response.json();
    
    // Update stored user data
    localStorage.setItem('user', JSON.stringify(data.user));
    
    return data.user;
  } catch (error) {
    console.error("Remove recipe error:", error);
    throw new Error(error.message || 'Failed to remove recipe');
  }
};

// Initialize default users on module load
initializeDefaultUsers(); 