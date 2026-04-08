import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  SimpleGrid,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Button,
  HStack,
  useColorModeValue,
  Divider,
  Flex,
  Icon
} from '@chakra-ui/react';
import { useFavorites } from '../context/FavoritesContext';
import RecipeCard from '../components/RecipeCard';
import { FaHeart, FaArrowLeft } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';

const MotionBox = motion.create(Box);

const Favorites = () => {
  const { favorites, removeFavorite } = useFavorites();
  const [hasCleared, setHasCleared] = useState(false);
  
  // Process favorites to ensure they have the required properties
  const processedFavorites = favorites.map(fav => ({
    ...fav,
    id: fav.id || fav.recipe_id,
    label: fav.title || fav.label,
    image: fav.image_url || fav.image,
    ingredientLines: typeof fav.ingredients === 'string' ? 
      JSON.parse(fav.ingredients) : 
      (fav.ingredients || [])
  }));
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100
      }
    }
  };
  
  // Theme-aware styles
  const bgColor = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.700', 'white');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  
  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, []);
  
  const clearFavorites = () => {
    // Remove all favorites
    favorites.forEach(recipe => {
      const recipeId = recipe.id || recipe.uri;
      removeFavorite(recipeId);
    });
    setHasCleared(true);
  };
  
  return (
    <Container maxW="1200px" py={8}>
      <MotionBox
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Flex align="center" mb={6}>
          <Button
            as={RouterLink}
            to="/"
            leftIcon={<Icon as={FaArrowLeft} />}
            variant="ghost"
            mr={4}
          >
            Back
          </Button>
          <Heading as="h1" size="xl" color={textColor}>
            <Icon as={FaHeart} color="red.400" mr={2} />
            Your Favorite Recipes
          </Heading>
        </Flex>
        
        {favorites.length > 0 ? (
          <>
            <Box 
              p={4} 
              mb={6} 
              bg={bgColor} 
              borderRadius="md" 
              borderWidth="1px"
              borderColor={borderColor}
              className="card-shadow"
            >
              <Flex justify="space-between" align="center">
                <Text fontSize="lg">
                  You have <Text as="span" fontWeight="bold" color="teal.500">{favorites.length}</Text> saved {favorites.length === 1 ? 'recipe' : 'recipes'}
                </Text>
                <Button 
                  colorScheme="red" 
                  variant="outline" 
                  size="sm"
                  onClick={clearFavorites}
                >
                  Clear All
                </Button>
              </Flex>
            </Box>
            
            <MotionBox
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              as={SimpleGrid}
              columns={{ base: 1, md: 2, lg: 3 }}
              spacing={6}
              mb={8}
            >
              {processedFavorites.map((recipe) => (
                <MotionBox key={recipe.id} variants={itemVariants}>
                  <RecipeCard recipe={recipe} />
                </MotionBox>
              ))}
            </MotionBox>
          </>
        ) : (
          <MotionBox
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Alert 
              status="info" 
              variant="subtle"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              textAlign="center"
              borderRadius="lg"
              p={8}
              bg={bgColor}
              borderWidth="1px"
              borderColor={borderColor}
              className="card-shadow"
            >
              <AlertIcon boxSize="40px" mr={0} mb={4} />
              <AlertTitle mt={4} mb={2} fontSize="xl">
                {hasCleared ? 'Favorites Cleared!' : 'No Favorites Yet'}
              </AlertTitle>
              <AlertDescription maxWidth="md" mb={4}>
                {hasCleared
                  ? 'You have removed all your favorite recipes.'
                  : 'Start exploring recipes and click the star icon to save your favorites here.'}
              </AlertDescription>
              <Button 
                as={RouterLink}
                to="/recipes"
                colorScheme="teal"
                mt={2}
              >
                Browse Recipes
              </Button>
            </Alert>
          </MotionBox>
        )}
      </MotionBox>
    </Container>
  );
};

export default Favorites; 