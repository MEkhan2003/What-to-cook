import { createContext, useState, useContext, useEffect } from 'react';
import { 
  getCurrentUser, 
  login as authLogin, 
  register as authRegister, 
  logout as authLogout,
  updateUser as authUpdateUser,
  saveRecipe as authSaveRecipe,
  removeRecipe as authRemoveRecipe
} from '../services/authService';

// Create auth context
const AuthContext = createContext();

// Auth provider component
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing user on mount
  useEffect(() => {
    const user = getCurrentUser();
    setUser(user);
    setLoading(false);
  }, []);

  // Login function
  const login = async (email, password) => {
    setLoading(true);
    try {
      const user = await authLogin(email, password);
      setUser(user);
      return user;
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (email, password, username, name) => {
    setLoading(true);
    try {
      const user = await authRegister({ email, password, username, name });
      setUser(user);
      return user;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    setLoading(true);
    try {
      await authLogout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Update user function
  const updateUser = async (userData) => {
    setLoading(true);
    try {
      const updatedUser = await authUpdateUser(userData);
      setUser(updatedUser);
      return updatedUser;
    } finally {
      setLoading(false);
    }
  };

  // Save recipe function
  const saveRecipe = async (recipe) => {
    if (!user) throw new Error('You must be logged in to save recipes');
    
    try {
      const updatedUser = await authSaveRecipe(recipe);
      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw error;
    }
  };

  // Remove recipe function
  const removeRecipe = async (recipeUri) => {
    if (!user) throw new Error('You must be logged in to remove recipes');
    
    try {
      const updatedUser = await authRemoveRecipe(recipeUri);
      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        loading, 
        login, 
        register, 
        logout, 
        updateUser,
        saveRecipe,
        removeRecipe,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook to use auth context
function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export { useAuth, AuthProvider };