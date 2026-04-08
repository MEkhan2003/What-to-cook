import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  Image,
  Button,
  Badge,
  Flex,
  VStack,
  HStack,
  Skeleton,
  useColorModeValue,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Table,
  Tbody,
  Tr,
  Td,
  List,
  ListItem,
  ListIcon,
  Divider,
  IconButton
} from '@chakra-ui/react';
import { TimeIcon, StarIcon, CheckIcon, InfoIcon, ExternalLinkIcon } from '@chakra-ui/icons';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';
import { fallbackImage } from '../utils/constants';
import axios from 'axios';
import { 
  EDAMAM_API_URL, 
  EDAMAM_APP_ID, 
  EDAMAM_APP_KEY,
  RECIPE_OF_DAY_KEY,
  RECIPE_OF_DAY_TIMESTAMP
} from '../config/config';

// Create a motion component using the new syntax
const MotionBox = motion.create(Box);

// Default recipes for when API is not available
const defaultRecipes = [
  {
    id: 'mediterranean-chickpea-salad-local',
    label: 'Mediterranean Chickpea Salad',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
    source: 'What to Cook',
    url: '#',
    cuisineType: ['Mediterranean'],
    mealType: ['Lunch'],
    healthLabels: ['Vegan', 'Vegetarian', 'Gluten-Free'],
    dietLabels: ['High-Fiber', 'Low-Fat'],
    cautions: [],
    ingredientLines: [
      '2 cans chickpeas, drained and rinsed',
      '1 cucumber, diced',
      '1 red bell pepper, diced',
      '1/2 red onion, finely diced',
      '1/2 cup kalamata olives, sliced',
      '1/2 cup feta cheese, crumbled',
      '1/4 cup fresh parsley, chopped',
      '3 tbsp olive oil',
      '2 tbsp lemon juice',
      '1 tsp dried oregano',
      'Salt and pepper to taste'
    ],
    calories: 320,
    totalTime: 15,
    yield: 4,
    totalNutrients: {},
    totalDaily: {},
    digest: []
  }
];

// Helper function to check if 24 hours have passed
const hasExpired = (timestamp) => {
  if (!timestamp) return true;
  const now = new Date().getTime();
  const diff = now - timestamp;
  return diff > 24 * 60 * 60 * 1000; // 24 hours in milliseconds
};

// Helper function to fetch a random recipe from Edamam
const fetchRandomRecipe = async () => {
  try {
    // Generate a random offset between 0 and 900 (assuming API has 1000 recipes)
    const randomOffset = Math.floor(Math.random() * 900);
    
    const response = await axios.get(`${EDAMAM_API_URL}`, {
      params: {
        type: 'public',
        app_id: EDAMAM_APP_ID,
        app_key: EDAMAM_APP_KEY,
        q: '', // Empty query to get all recipes
        random: true,
        from: randomOffset,
        to: randomOffset + 1
      }
    });

    if (response.data.hits && response.data.hits.length > 0) {
      const recipe = response.data.hits[0].recipe;
      return {
        uri: recipe.uri,
        id: recipe.uri.split('#')[1],
        label: recipe.label,
        image: recipe.image,
        url: recipe.url,
        cuisineType: recipe.cuisineType || [],
        mealType: recipe.mealType || [],
        healthLabels: recipe.healthLabels || [],
        ingredientLines: recipe.ingredientLines || [],
        calories: Math.round(recipe.calories) || 0,
        totalTime: recipe.totalTime || 0,
        yield: recipe.yield || 0,
        dietLabels: recipe.dietLabels || [],
        cautions: recipe.cautions || [],
        nutrients: recipe.totalNutrients || {}
      };
    }
    throw new Error('No recipes found');
  } catch (error) {
    console.error('Error fetching recipe:', error);
    // Return a random default recipe if API fails
    return defaultRecipes[Math.floor(Math.random() * defaultRecipes.length)];
  }
};

function RecipeOfTheDay() {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const [isFav, setIsFav] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  // Color mode values
  const bgColor = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.800', 'white');
  const subtleTextColor = useColorModeValue('gray.600', 'gray.400');
  const cardBg = useColorModeValue('teal.50', 'teal.900');
  const borderColor = useColorModeValue('teal.100', 'teal.700');
  const headingBgColor = useColorModeValue("teal.500", "teal.800");
  const timeIconColor = useColorModeValue('blue.600', 'blue.200');
  const ingredientTextColor = useColorModeValue('gray.700', 'gray.300');

  // Helper function to get recipe ID
  const getRecipeId = (recipe) => {
    if (recipe.uri) {
      // Extract ID from Edamam URI
      return recipe.uri.split('#recipe_')[1];
    }
    // For default recipes, use their ID directly
    return recipe.id;
  };
  
  useEffect(() => {
    const loadRecipeOfTheDay = async () => {
      try {
        setLoading(true);
        
        // Check localStorage for existing recipe
        const storedRecipe = localStorage.getItem(RECIPE_OF_DAY_KEY);
        const timestamp = parseInt(localStorage.getItem(RECIPE_OF_DAY_TIMESTAMP));
        
        let dailyRecipe;
        
        // If we have a stored recipe and it's less than 24 hours old, use it
        if (storedRecipe && !hasExpired(timestamp)) {
          dailyRecipe = JSON.parse(storedRecipe);
        } else {
          // Fetch new recipe from Edamam API
          dailyRecipe = await fetchRandomRecipe();
          
          // Save to localStorage with timestamp
          localStorage.setItem(RECIPE_OF_DAY_KEY, JSON.stringify(dailyRecipe));
          localStorage.setItem(RECIPE_OF_DAY_TIMESTAMP, new Date().getTime().toString());
        }

        // Ensure the recipe has a consistent ID format
        dailyRecipe.id = dailyRecipe.id || dailyRecipe.uri?.split('#recipe_')[1];
        setRecipe(dailyRecipe);
        setIsFav(isFavorite(dailyRecipe));
      } catch (error) {
        console.error('Error loading recipe of the day:', error);
        toast({
          title: 'Error loading recipe',
          description: 'Using a backup recipe instead.',
          status: 'warning',
          duration: 3000,
          isClosable: true,
        });
        
        // Use a random default recipe if something goes wrong
        const defaultRecipe = defaultRecipes[Math.floor(Math.random() * defaultRecipes.length)];
        setRecipe(defaultRecipe);
        setIsFav(isFavorite(defaultRecipe));
      } finally {
        setLoading(false);
      }
    };

    loadRecipeOfTheDay();
  }, [isFavorite, toast]);
  
  const toggleFavorite = async () => {
    if (!recipe) return;
    
    try {
      if (isFav) {
        await removeFavorite(recipe);
      } else {
        await addFavorite(recipe);
      }
      setIsFav(!isFav);
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast({
        title: 'Error',
        description: 'Failed to update favorites',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };
  
  // Handle viewing full recipe details
  const handleViewFullRecipe = () => {
    if (!recipe) return;

    // Save recipe to session storage to avoid API calls
    const recipeWithFullData = {
      ...recipe,
      isLocalRecipe: true,
      source: recipe.source || 'Local Recipe',
      url: recipe.url || '#',
      totalNutrients: recipe.totalNutrients || {},
      cuisineType: recipe.cuisineType || [],
      mealType: recipe.mealType || [],
      healthLabels: recipe.healthLabels || [],
      digest: [],
      ingredients: recipe.ingredientLines.map(line => ({ text: line })),
      yield: recipe.yield || 4,
      totalDaily: {},
      dietLabels: recipe.dietLabels || [],
      cautions: recipe.cautions || []
    };

    // Store in session storage
    sessionStorage.setItem(`recipe-${recipe.id}`, JSON.stringify(recipeWithFullData));
    
    // Navigate with complete recipe data
    navigate(`/recipe/${recipe.id}`, { 
      state: { recipe: recipeWithFullData }
    });
    
    // Close the modal if it's open
    onClose();
  };

  // Format cooking time
  const formatCookingTime = (time) => {
    if (!time || time === 0) return 'Time varies';
    if (time >= 60) {
      const hours = Math.floor(time / 60);
      const minutes = time % 60;
      return `${hours} hour${hours > 1 ? 's' : ''}${minutes > 0 ? ` ${minutes} min` : ''}`;
    } else {
      return `${time} min`;
    }
  };

  // Handle viewing recipe preview
  const handleViewRecipePreview = () => {
    if (!recipe) return;
    onOpen();
  };
  
  if (loading) {
    return (
      <Box
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        borderColor={borderColor}
        bg={cardBg}
        p={6}
        className="recipe-card"
      >
        <Flex direction={{ base: 'column', md: 'row' }} gap={6}>
          <Skeleton height="250px" width={{ base: '100%', md: '40%' }} borderRadius="md" />
          
          <VStack spacing={4} align="stretch" flex="1">
            <Skeleton height="36px" width="70%" />
            <Skeleton height="24px" width="40%" />
            <Skeleton height="20px" width="60%" />
            <Skeleton height="20px" width="80%" />
            <Skeleton height="40px" width="30%" />
          </VStack>
        </Flex>
      </Box>
    );
  }
  
  if (!recipe) {
    return (
      <Box
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        borderColor={borderColor}
        bg={cardBg}
        p={6}
        className="recipe-card"
      >
        <Text>Failed to load recipe of the day. Please try again later.</Text>
      </Box>
    );
  }
  
  return (
    <MotionBox
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      borderColor={borderColor}
      bg={cardBg}
      boxShadow="md"
      className="recipe-card card-shadow"
    >
      <Heading
        as="h2"
        size="md"
        bg={headingBgColor}
        color="white"
        py={3}
        px={6}
        textAlign="center"
      >
        Recipe of the Day
      </Heading>
      
      <Flex direction={{ base: 'column', md: 'row' }} p={6} gap={6}>
        <Box position="relative" width={{ base: '100%', md: '40%' }}>
          <Image
            src={recipe.image}
            alt={recipe.label}
            borderRadius="md"
            width="100%"
            height="250px"
            objectFit="cover"
            fallbackSrc={fallbackImage}
          />
          
          <Button
            position="absolute"
            top={2}
            right={2}
            size="sm"
            onClick={toggleFavorite}
            colorScheme={isFav ? "yellow" : "gray"}
            leftIcon={<StarIcon />}
            opacity={isFav ? 1 : 0.7}
            _hover={{ opacity: 1 }}
          >
            {isFav ? "Favorite!" : "Add to Favorites"}
          </Button>
          
          <HStack 
            position="absolute" 
            bottom={2} 
            left={2} 
            spacing={2}
          >
            {recipe.healthLabels?.includes('Vegetarian') && (
              <Badge variant="diet" colorScheme="green">
                Vegetarian
              </Badge>
            )}
            {recipe.healthLabels?.includes('Vegan') && (
              <Badge variant="diet" colorScheme="green">
                Vegan
              </Badge>
            )}
            {recipe.healthLabels?.includes('Gluten-Free') && (
              <Badge variant="diet" colorScheme="purple">
                Gluten-Free
              </Badge>
            )}
          </HStack>
        </Box>
        
        <VStack align="stretch" spacing={4} flex="1">
          <Heading as="h3" size="lg" color={textColor}>
            {recipe.label}
          </Heading>
          
          <HStack>
            <Badge colorScheme="blue">
              {recipe.cuisineType?.[0]} Cuisine
            </Badge>
            <Badge colorScheme="purple">
              {recipe.mealType?.[0]}
            </Badge>
            <Flex align="center">
              <TimeIcon mr={1} color={timeIconColor} />
              <Text fontSize="sm">{formatCookingTime(recipe.totalTime)}</Text>
            </Flex>
          </HStack>
          
          <Text color={subtleTextColor} fontSize="sm">
            Approx. {Math.round(recipe.calories)} calories | {recipe.ingredientLines?.length} ingredients
          </Text>
          
          <Box>
            <Heading as="h4" size="sm" mb={2} color={textColor}>
              Ingredients
            </Heading>
            <VStack align="start" spacing={1} maxH="150px" overflowY="auto" px={2}>
              {recipe.ingredientLines?.slice(0, 5).map((ingredient, index) => (
                <Text key={index} fontSize="sm" color={ingredientTextColor}>
                  • {ingredient}
                </Text>
              ))}
              {recipe.ingredientLines?.length > 5 && (
                <Text fontSize="sm" fontStyle="italic" color={subtleTextColor}>
                  And {recipe.ingredientLines.length - 5} more...
                </Text>
              )}
            </VStack>
          </Box>
          
          <Box mt={4}>
            <Button
              colorScheme="teal"
              leftIcon={<InfoIcon />}
              width="100%"
              onClick={handleViewRecipePreview}
              size="lg"
            >
              View Recipe Details
            </Button>
          </Box>

          {/* Recipe Preview Modal */}
          <Modal isOpen={isOpen} onClose={onClose} size="xl">
            <ModalOverlay />
            <ModalContent>
              <ModalHeader 
                bg={headingBgColor} 
                color="white" 
                borderTopRadius="md"
              >
                {recipe?.label}
              </ModalHeader>
              <ModalCloseButton color="white" />
              
              <ModalBody 
                py={6} 
                maxH={{ base: "70vh", md: "65vh" }}
                overflowY="auto"
                css={{
                  '&::-webkit-scrollbar': {
                    width: '4px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: '#f1f1f1',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: '#888',
                    borderRadius: '4px',
                  },
                  '&::-webkit-scrollbar-thumb:hover': {
                    background: '#555',
                  },
                }}
              >
                <VStack spacing={6} align="stretch">
                  {/* Recipe Image and Basic Info */}
                  <Flex gap={6} direction={{ base: "column", md: "row" }}>
                    <Image
                      src={recipe?.image}
                      alt={recipe?.label}
                      borderRadius="md"
                      width={{ base: "100%", md: "300px" }}
                      height={{ base: "250px", md: "300px" }}
                      objectFit="cover"
                      fallbackSrc={fallbackImage}
                    />
                    
                    <VStack align="stretch" flex="1" spacing={4}>
                      {/* Diet and Health Labels */}
                      <Box>
                        <Text fontWeight="bold" mb={2}>Diet & Health Labels:</Text>
                        <Flex wrap="wrap" gap={2}>
                          {recipe?.healthLabels?.map((label) => (
                            <Badge key={label} colorScheme="green">
                              {label}
                            </Badge>
                          ))}
                          {recipe?.dietLabels?.map((label) => (
                            <Badge key={label} colorScheme="purple">
                              {label}
                            </Badge>
                          ))}
                        </Flex>
                      </Box>
                      
                      {/* Quick Info Table */}
                      <Table variant="simple" size="sm">
                        <Tbody>
                          <Tr>
                            <Td fontWeight="bold" pl={0}>Total Time:</Td>
                            <Td>{formatCookingTime(recipe?.totalTime)}</Td>
                          </Tr>
                          <Tr>
                            <Td fontWeight="bold" pl={0}>Prep Time:</Td>
                            <Td>15-20 minutes</Td>
                          </Tr>
                          <Tr>
                            <Td fontWeight="bold" pl={0}>Cook Time:</Td>
                            <Td>{recipe?.totalTime ? `${recipe.totalTime - 15} minutes` : 'Varies'}</Td>
                          </Tr>
                          <Tr>
                            <Td fontWeight="bold" pl={0}>Cuisine:</Td>
                            <Td>{recipe?.cuisineType?.[0] || 'Various'}</Td>
                          </Tr>
                          <Tr>
                            <Td fontWeight="bold" pl={0}>Meal Type:</Td>
                            <Td>{recipe?.mealType?.[0] || 'Any'}</Td>
                          </Tr>
                          <Tr>
                            <Td fontWeight="bold" pl={0}>Calories:</Td>
                            <Td>{Math.round(recipe?.calories || 0)} kcal</Td>
                          </Tr>
                          <Tr>
                            <Td fontWeight="bold" pl={0}>Servings:</Td>
                            <Td>{recipe?.yield || 4} servings</Td>
                          </Tr>
                          <Tr>
                            <Td fontWeight="bold" pl={0}>Calories per Serving:</Td>
                            <Td>{Math.round((recipe?.calories || 0) / (recipe?.yield || 4))} kcal</Td>
                          </Tr>
                        </Tbody>
                      </Table>
                    </VStack>
                  </Flex>

                  <Divider />
                  
                  {/* Ingredients */}
                  <Box>
                    <Heading size="md" mb={3}>Ingredients</Heading>
                    <List spacing={2}>
                      {recipe?.ingredientLines?.map((ingredient, index) => (
                        <ListItem key={index}>
                          <ListIcon as={CheckIcon} color="green.500" />
                          {ingredient}
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                  
                  {/* Cooking Instructions */}
                  <Box>
                    <Heading size="md" mb={3}>Estimated Cooking Steps</Heading>
                    <List spacing={3}>
                      <ListItem>
                        <ListIcon as={CheckIcon} color="green.500" />
                        Gather all ingredients and necessary equipment.
                      </ListItem>
                      <ListItem>
                        <ListIcon as={CheckIcon} color="green.500" />
                        Prepare all ingredients as listed (washing, chopping, measuring).
                      </ListItem>
                      {recipe?.ingredientLines?.some(i => i.toLowerCase().includes('oven')) && (
                        <ListItem>
                          <ListIcon as={CheckIcon} color="green.500" />
                          Preheat oven according to recipe requirements.
                        </ListItem>
                      )}
                      <ListItem>
                        <ListIcon as={CheckIcon} color="green.500" />
                        Follow the ingredient list order for best results.
                      </ListItem>
                      <ListItem>
                        <ListIcon as={CheckIcon} color="green.500" />
                        Cook time: {formatCookingTime(recipe?.totalTime)} (including preparation)
                      </ListItem>
                    </List>
                  </Box>

                  {/* Tips */}
                  <Box>
                    <Heading size="md" mb={3}>Tips</Heading>
                    <List spacing={2}>
                      <ListItem>
                        <ListIcon as={CheckIcon} color="green.500" />
                        Read through all ingredients and steps before starting
                      </ListItem>
                      <ListItem>
                        <ListIcon as={CheckIcon} color="green.500" />
                        Prep all ingredients before cooking for smooth workflow
                      </ListItem>
                      {recipe?.healthLabels?.includes('Vegetarian') && (
                        <ListItem>
                          <ListIcon as={CheckIcon} color="green.500" />
                          This recipe is vegetarian-friendly
                        </ListItem>
                      )}
                    </List>
                  </Box>
                </VStack>
              </ModalBody>

              <ModalFooter bg="gray.50" borderBottomRadius="md">
                <Button 
                  colorScheme="blue" 
                  mr={3} 
                  leftIcon={<FaArrowRight />}
                  onClick={handleViewFullRecipe}
                >
                  View Full Recipe
                </Button>
                {recipe?.url && recipe.url !== '#' && (
                  <Button
                    variant="outline"
                    rightIcon={<ExternalLinkIcon />}
                    onClick={() => window.open(recipe.url, '_blank')}
                  >
                    Source
                  </Button>
                )}
              </ModalFooter>
            </ModalContent>
          </Modal>
        </VStack>
      </Flex>
    </MotionBox>
  );
}

export default RecipeOfTheDay; 