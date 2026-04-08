import { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Image,
  Text,
  Badge,
  Flex,
  Button,
  ButtonGroup,
  Skeleton,
  HStack,
  Tooltip,
  VStack,
  Table,
  Tbody,
  Tr,
  Td,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  IconButton,
  useColorModeValue,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { TimeIcon, InfoIcon, StarIcon } from '@chakra-ui/icons';
import { useFavorites } from '../context/FavoritesContext';
import { motion } from 'framer-motion';
import { placeholderImage, fallbackImage } from '../utils/constants';

// Wrap component with motion for animation
const MotionBox = motion.create(Box);

const RecipeCard = ({ recipe, navigateToCuisine, showEstimatedTime, userIngredients }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const [isLoading, setIsLoading] = useState(true);
  const [isFav, setIsFav] = useState(false);
  const recipeTitle = recipe.label || recipe.title;

  // Check favorite status
  useEffect(() => {
    const recipeId = extractRecipeId(recipe.url);
    const isFavorited = isFavorite({
      id: recipeId,
      label: recipe.label,
      image: recipe.image,
      cuisineType: recipe.cuisineType,
      url: recipe.url,
    });
    setIsFav(isFavorited);
  }, [recipe, isFavorite]);

  // Simulate image loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Theme-aware styles
  const cardBg = useColorModeValue('white', 'gray.800');
  const cardBorder = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'white');
  const subtleTextColor = useColorModeValue('gray.600', 'gray.400');

  // Check if the recipe has dietary labels
  const isVegetarian = recipe.healthLabels?.includes('Vegetarian');
  const isVegan = recipe.healthLabels?.includes('Vegan');
  const isGlutenFree = recipe.healthLabels?.includes('Gluten-Free');
  
  // Get cuisine type with proper capitalization
  const getCuisineType = () => {
    if (!recipe.cuisineType || recipe.cuisineType.length === 0) {
      return 'Various';
    }
    
    const cuisine = recipe.cuisineType[0];
    // Capitalize first letter of each word
    return cuisine
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  // Extract recipe ID from URL or use direct ID
  const extractRecipeId = (recipe) => {
    // If recipe has a direct ID (from database), use it
    if (recipe.id || recipe.recipe_id) {
      return recipe.id || recipe.recipe_id;
    }
    
    // If recipe has a URL, extract ID from it
    if (recipe.url) {
      const parts = recipe.url.split('/recipe/');
      if (parts.length > 1) {
        const remaining = parts[1];
        const idParts = remaining.split('/');
        if (idParts.length > 0) {
          return idParts[0];
        }
      }
      return encodeURIComponent(recipe.url); // Fallback to encoded URL
    }
    
    // Last fallback - use recipe label/title if available
    return recipe.label ? encodeURIComponent(recipe.label) : 'unknown';
  };
  
  // Get recipe ID for linking to details page
  const recipeId = extractRecipeId(recipe);
  
  // Handle favorites toggle
  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      if (isFav) {
        await removeFavorite(recipe);
        setIsFav(false);
      } else {
        await addFavorite({
          id: recipeId,
          label: recipe.label || recipe.title,
          image: recipe.image || recipe.image_url,
          cuisineType: recipe.cuisineType || recipe.cuisine_type,
          url: recipe.url,
          ingredientLines: recipe.ingredientLines || recipe.ingredients,
          totalTime: recipe.totalTime || recipe.cooking_time,
          healthLabels: recipe.healthLabels || recipe.health_labels || []
        });
        setIsFav(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };
  
  // Store recipe in session storage for easy retrieval
  const handleViewDetails = () => {
    // Save this recipe to session storage for retrieval in the details page
    sessionStorage.setItem(`recipe-${recipeId}`, JSON.stringify(recipe));
    
    // Also maintain a list of fallback recipes in local storage
    const fallbackRecipes = localStorage.getItem('fallback-recipes');
    let recipes = fallbackRecipes ? JSON.parse(fallbackRecipes) : [];
    
    // Check if this recipe is already in the list
    const exists = recipes.some(r => extractRecipeId(r.url) === recipeId);
    if (!exists) {
      recipes.push(recipe);
      localStorage.setItem('fallback-recipes', JSON.stringify(recipes));
    }
    
    // Store ingredient amounts if available
    if (userIngredients && userIngredients.length > 0) {
      sessionStorage.setItem('recipe-ingredients-list', JSON.stringify(userIngredients));
    }
  };
  
  // Format cooking time display
  const formatCookingTime = () => {
    // If there's an estimated time from ingredient quantities, show it
    if (recipe.estimatedTimeDisplay) {
      return recipe.estimatedTimeDisplay;
    }
    
    // Otherwise use the recipe's original time
    const time = recipe.totalTime || recipe.cooking_time;
    
    if (!time || time === 0) return 'Time varies';
    
    if (time >= 60) {
      const hours = Math.floor(time / 60);
      const minutes = time % 60;
      return `${hours} hour${hours > 1 ? 's' : ''}${minutes > 0 ? ` ${minutes} min` : ''}`;
    } else {
      return `${time} min`;
    }
  };

  // Calculate ingredient matches
  const calculateIngredientMatches = () => {
    try {
      // Early return if no user ingredients
      if (!userIngredients || !Array.isArray(userIngredients) || userIngredients.length === 0) {
        return { matchedCount: 0, totalCount: 0, percentage: 0 };
      }

      // Get recipe ingredients
      const recipeIngredientsList = [];
      
      // Try to get ingredients from ingredientLines field
      if (recipe.ingredientLines && recipe.ingredientLines.length > 0) {
        recipeIngredientsList.push(...recipe.ingredientLines);
      }
      
      // Also try to get ingredients from ingredients array if available
      if (recipe.ingredients && recipe.ingredients.length > 0) {
        recipe.ingredients.forEach(ing => {
          const text = ing.text || ing.food;
          if (text && !recipeIngredientsList.includes(text)) {
            recipeIngredientsList.push(text);
          }
        });
      }
      
      // If we still don't have ingredients, return zeros
      if (recipeIngredientsList.length === 0) {
        return { matchedCount: 0, totalCount: 0, percentage: 0 };
      }
      
      // Get user ingredient names - in the Ingredients component,
      // they are stored as objects with a 'name' property
      const userIngredientNames = userIngredients.map(ing => {
        if (typeof ing === 'object' && ing !== null && ing.name) {
          return ing.name.toLowerCase().trim();
        }
        return '';
      }).filter(Boolean);
      
      // If no valid user ingredients, return zeros
      if (userIngredientNames.length === 0) {
        return { matchedCount: 0, totalCount: 0, percentage: 0 };
      }

      // Count matches
      let matchedCount = 0;
      
      // Check each recipe ingredient for matches
      recipeIngredientsList.forEach(recipeIngredient => {
        const recipeIngLower = recipeIngredient.toLowerCase();
        
        // Check against each user ingredient
        for (const userIngName of userIngredientNames) {
          // Consider it a match if user ingredient is a substring of recipe ingredient
          if (recipeIngLower.includes(userIngName)) {
            matchedCount++;
            break; // Count each recipe ingredient only once
          }
        }
      });
      
      const totalCount = recipeIngredientsList.length;
      const percentage = Math.round((matchedCount / totalCount) * 100);
      
      return { matchedCount, totalCount, percentage };
    } catch (error) {
      console.error("Error calculating ingredient matches:", error);
      return { matchedCount: 0, totalCount: 0, percentage: 0 };
    }
  };
  
  const { matchedCount, totalCount, percentage } = calculateIngredientMatches();

  // Extract clean list of recipe ingredients for display
  const getRecipeIngredients = () => {
    const ingredients = [];
    
    // Handle ingredientLines array
    if (recipe.ingredientLines && Array.isArray(recipe.ingredientLines)) {
      ingredients.push(...recipe.ingredientLines);
    }
    
    // Handle ingredients array from Edamam API
    if (recipe.ingredients && Array.isArray(recipe.ingredients)) {
      recipe.ingredients.forEach(ing => {
        const text = ing.text || (ing.food ? `${ing.quantity || ''} ${ing.measure || ''} ${ing.food}`.trim() : null);
        if (text && !ingredients.includes(text)) {
          ingredients.push(text);
        }
      });
    }
    
    // Handle ingredients as JSON string from database
    const possibleIngredientFields = ['ingredients', 'recipe_ingredients'];
    for (const field of possibleIngredientFields) {
      const ingredientsData = recipe[field];
      if (ingredientsData && typeof ingredientsData === 'string') {
        try {
          const parsedIngredients = JSON.parse(ingredientsData);
          if (Array.isArray(parsedIngredients)) {
            parsedIngredients.forEach(ing => {
              if (typeof ing === 'string') {
                ingredients.push(ing);
              } else if (ing.text) {
                ingredients.push(ing.text);
              } else if (ing.food) {
                ingredients.push(ing.food);
              }
            });
          }
        } catch (error) {
          console.warn(`Failed to parse ${field} JSON:`, error);
        }
      }
    }
    
    return ingredients;
  };

  const recipeIngredients = getRecipeIngredients();

  return (
    <MotionBox
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      position="relative"
    >
      <Box 
        borderWidth="1px" 
        borderRadius="lg" 
        overflow="hidden" 
        borderColor={cardBorder}
        bg={cardBg}
        boxShadow="md"
        height="100%"
        className="recipe-card card-shadow" 
        transition="all 0.3s ease"
        _hover={{ boxShadow: 'lg' }}
      >
        {/* Favorite Button */}
        <IconButton
          icon={<StarIcon />}
          aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
          position="absolute"
          top={2}
          right={2}
          size="sm"
          zIndex={2}
          color={isFav ? "yellow.400" : "gray.300"}
          bg={isFav ? "rgba(0,0,0,0.2)" : "white"}
          onClick={toggleFavorite}
          _hover={{ transform: 'scale(1.1)' }}
          transition="all 0.2s"
        />

        {/* Recipe Image */}
        {isLoading ? (
          <Skeleton height="200px" width="100%" />
        ) : (
          <Box position="relative">
            <Image 
              src={recipe.image || recipe.image_url} 
              alt={recipe.label || recipe.title || 'Recipe'}
              height="200px"
              width="100%"
              objectFit="cover"
              fallbackSrc={fallbackImage}
              transition="transform 0.3s ease"
              _hover={{ transform: 'scale(1.05)' }}
            />
          </Box>
        )}

        {/* Badge Group */}
        <HStack 
          position="absolute" 
          top="170px" 
          left={0} 
          p={2} 
          spacing={2} 
          flexWrap="wrap"
        >
          {isVegetarian && (
            <Badge variant="diet" colorScheme="green">
              Vegetarian
            </Badge>
          )}
          {isVegan && (
            <Badge variant="diet" colorScheme="green">
              Vegan
            </Badge>
          )}
          {isGlutenFree && (
            <Badge variant="diet" colorScheme="purple">
              Gluten-Free
            </Badge>
          )}
          {formatCookingTime() !== 'Time varies' && (
            <Badge variant="time" colorScheme="blue">
              {formatCookingTime()}
            </Badge>
          )}
        </HStack>

        {/* Recipe Content */}
        <Box p={4}>
          <Heading 
            as="h3" 
            size="md" 
            noOfLines={2} 
            mb={2}
            color={textColor}
          >
            {recipe.label || recipe.title}
          </Heading>
          
          <HStack spacing={4} mt={2} mb={3}>
            <Flex align="center">
              <TimeIcon mr={1} color={subtleTextColor} />
              <Text fontSize="sm" color={subtleTextColor}>
                {formatCookingTime()}
              </Text>
            </Flex>
            
            <Text 
              fontSize="sm" 
              fontWeight="medium" 
              color={subtleTextColor}
              cursor={navigateToCuisine ? "pointer" : "default"}
              onClick={navigateToCuisine ? () => navigateToCuisine(recipe.cuisineType?.[0]) : undefined}
              _hover={navigateToCuisine ? { textDecoration: 'underline' } : {}}
            >
              {getCuisineType()}
            </Text>
          </HStack>
          
          {userIngredients && userIngredients.length > 0 && (
            <Box 
              mb={4} 
              p={2} 
              bg={useColorModeValue('gray.50', 'gray.700')} 
              borderRadius="md"
              borderWidth="1px"
              borderColor={useColorModeValue('gray.100', 'gray.600')}
            >
              <Text fontSize="sm" fontWeight="bold" mb={1}>
                Ingredient Match: {percentage}%
              </Text>
              <Text fontSize="xs" color={subtleTextColor}>
                {matchedCount} of {totalCount} ingredients in your kitchen
              </Text>
            </Box>
          )}

          <ButtonGroup spacing={2} width="100%" mt={3}>
            <Button 
              as={RouterLink} 
              to={`/recipe/${recipeId}`} 
              colorScheme="teal" 
              width="full"
              onClick={handleViewDetails}
              _hover={{ transform: 'translateY(-2px)', boxShadow: 'md' }}
              transition="all 0.2s"
            >
              View Recipe
            </Button>
            
            <Button 
              variant="outline" 
              colorScheme="teal" 
              onClick={onOpen}
              aria-label="Quick view"
              _hover={{ bg: useColorModeValue('teal.50', 'teal.900') }}
            >
              <InfoIcon color={useColorModeValue('teal.500', 'teal.200')} />
            </Button>
          </ButtonGroup>
        </Box>
      </Box>

      {/* Quick View Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent bg={useColorModeValue('white', 'gray.800')}>
          <ModalHeader color={textColor}>{recipe.label}</ModalHeader>
          <ModalCloseButton color={textColor} />
          <ModalBody>
            <Table variant="simple" colorScheme={useColorModeValue("gray", "teal")}>
              <Tbody>
                {recipeIngredients.map((ingredient, index) => {
                  // Get user ingredient names
                  const userIngredientNames = userIngredients 
                    ? userIngredients.map(ing => (
                        typeof ing === 'object' && ing !== null && ing.name 
                          ? ing.name.toLowerCase().trim()
                          : ''
                      )).filter(Boolean)
                    : [];

                  // Check if this ingredient is in the user's ingredients list
                  const ingredientLower = typeof ingredient === 'string' 
                    ? ingredient.toLowerCase()
                    : '';
                    
                  const isMatched = userIngredientNames.some(userIng => 
                    ingredientLower.includes(userIng)
                  );
                  
                  return (
                    <Tr key={index} bg={useColorModeValue("white", "gray.800")}>
                      <Td borderColor={useColorModeValue("gray.200", "gray.600")}>
                        <Text 
                          color={isMatched 
                            ? useColorModeValue("green.600", "green.300") 
                            : useColorModeValue("gray.700", "gray.300")}
                          fontWeight={isMatched ? "bold" : "normal"}
                        >
                          {ingredient}
                        </Text>
                      </Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          </ModalBody>
          <ModalFooter>
            <Button 
              as={RouterLink} 
              to={`/recipe/${recipeId}`} 
              colorScheme="teal" 
              mr={3}
              onClick={() => {
                handleViewDetails();
                onClose();
              }}
            >
              Full Details
            </Button>
            <Button variant="ghost" onClick={onClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </MotionBox>
  );
};

export default RecipeCard; 