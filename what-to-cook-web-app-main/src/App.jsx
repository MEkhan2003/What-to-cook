import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Box, ChakraProvider, CSSReset, Container, ColorModeScript } from '@chakra-ui/react'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Recipes from './pages/Recipes'
import RecipeDetail from './pages/RecipeDetail'
import Preferences from './pages/Preferences'
import Ingredients from './pages/Ingredients'
import DietPlan from './pages/DietPlan'
import DietPlanCreator from './pages/DietPlanCreator'
import DietPlanDetail from './pages/DietPlanDetail'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'
import Favorites from './pages/Favorites'
import theme from './theme'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { FavoritesProvider } from './context/FavoritesContext'
import { DietPlanProvider } from './context/DietPlanContext'
import { DietProgressProvider } from './context/DietProgressContext'

// Create a component that uses the theme context
const DarkModeOverlay = () => {
  // We'll use the DOM to detect dark mode
  return (
    <Box 
      position="absolute"
      top="0"
      left="0"
      right="0"
      bottom="0"
      zIndex="0"
      className="overlay"
      transition="background-color 0.3s ease"
      data-theme="light" // Initial value, will be updated by ThemeContext
    />
  );
};

function App() {
  return (
    <ChakraProvider theme={theme}>
      <CSSReset />
      <ThemeProvider>
        <AuthProvider>
          <FavoritesProvider>
            <DietPlanProvider>
              <DietProgressProvider>
                <Router>
                <Box 
                  minH="100vh"
                  bgImage="url('https://images.unsplash.com/photo-1495195134817-aeb325a55b65?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1776&q=80')"
                  bgSize="cover"
                  bgPosition="center"
                  bgRepeat="no-repeat"
                  bgAttachment="fixed"
                  position="relative"
                >
                {/* Add an overlay to ensure text readability */}
                <DarkModeOverlay />
                
                {/* Content */}
                <Box position="relative" zIndex="1">
                  <Navbar />
                  <Container as="main" py={{ base: 4, md: 8 }} px={{ base: 4, md: 6 }}>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/recipes" element={<Recipes />} />
                      <Route path="/recipe/:id" element={<RecipeDetail />} />
                      <Route path="/ingredients" element={<Ingredients />} />
                      <Route path="/diet-plan" element={<DietPlan />} />
                      <Route path="/diet-plan/create" element={<DietPlanCreator />} />
                      <Route path="/diet-plan/:id" element={<DietPlanDetail />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/favorites" element={<Favorites />} />
                    </Routes>
                  </Container>
                </Box>
              </Box>
                </Router>
              </DietProgressProvider>
            </DietPlanProvider>
          </FavoritesProvider>
        </AuthProvider>
      </ThemeProvider>
    </ChakraProvider>
  )
}

export default App 