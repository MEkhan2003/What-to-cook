import React, { createContext, useState, useEffect, useContext } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // Check if user previously selected a theme
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('darkMode');
    return savedTheme ? JSON.parse(savedTheme) : false;
  });

  // Update localStorage when theme changes
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    
    // Apply theme to body
    document.body.dataset.theme = darkMode ? 'dark' : 'light';
    
    // Update overlay background color
    const overlayElements = document.querySelectorAll('.overlay');
    overlayElements.forEach(element => {
      if (darkMode) {
        element.style.backgroundColor = 'rgba(0, 0, 0, 0.85)';
      } else {
        element.style.backgroundColor = 'rgba(255, 255, 255, 0.85)';
      }
    });
    
    // Apply theme to drawer content
    const drawerContents = document.querySelectorAll('.chakra-modal__content');
    drawerContents.forEach(element => {
      element.dataset.theme = darkMode ? 'dark' : 'light';
    });
  }, [darkMode]);

  // Toggle between dark and light mode
  const toggleDarkMode = () => {
    setDarkMode(prevMode => !prevMode);
  };

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use the theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext; 