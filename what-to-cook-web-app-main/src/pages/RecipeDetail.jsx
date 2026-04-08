import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { getRecipe } from '../services/api';
import CommentSection from '../components/CommentSection';
import {
  Box,
  Container,
  Heading,
  Text,
  Image,
  HStack,
  VStack,
  Badge,
  Button,
  List,
  ListItem,
  ListIcon,
  Divider,
  Flex,
  useToast,
  Grid,
  GridItem,
  Skeleton,
  Alert,
  AlertIcon,
  Link,
  IconButton,
  Table,
  Tbody,
  Tr,
  Td,
} from '@chakra-ui/react';
import { ChevronLeftIcon, ExternalLinkIcon, CheckCircleIcon, StarIcon } from '@chakra-ui/icons';
import ReviewSystem from '../components/ReviewSystem';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Get search parameters to check if we have ingredient amounts
  const [searchParams] = useSearchParams();
  const hasIngredientAmounts = searchParams.get('hasAmounts') === 'true';
  const [ingredientsList, setIngredientsList] = useState([]);
  
  // Function to extract recipe ID from Edamam URL
  const extractRecipeId = (url) => {
    // Example URL: https://www.edamam.com/recipe/pasta-primavera-1b6dfeaf0988f96b187c7c9bb69a14fa/pasta
    const parts = url.split('/recipe/');
    if (parts.length > 1) {
      const remaining = parts[1];
      const idParts = remaining.split('/');
      if (idParts.length > 0) {
        return idParts[0];
      }
    }
    return url; // Return the full URL if we couldn't extract an ID
  };
  
  useEffect(() => {
    // Get stored ingredients list from sessionStorage if available
    const storedIngredientsList = sessionStorage.getItem('recipe-ingredients-list');
    if (storedIngredientsList) {
      try {
        setIngredientsList(JSON.parse(storedIngredientsList));
      } catch (e) {
        console.error('Failed to parse stored ingredients list', e);
      }
    }
    
    const fetchRecipe = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // First try to get the recipe from session storage
        const storedRecipe = sessionStorage.getItem(`recipe-${id}`);
        
        if (storedRecipe) {
          const parsedRecipe = JSON.parse(storedRecipe);
          setRecipe(parsedRecipe);
          return;
        }
        
        // Try to fetch from API
        const recipeData = await getRecipe(id);
        if (recipeData) {
          sessionStorage.setItem(`recipe-${id}`, JSON.stringify(recipeData));
          setRecipe(recipeData);
          return;
        }
        
        // Try fallback recipes from local storage
        const fallbackRecipes = localStorage.getItem('fallback-recipes');
        if (fallbackRecipes) {
          const recipes = JSON.parse(fallbackRecipes);
          const foundRecipe = recipes.find(r => {
            const recipeId = r.uri ? r.uri.split('_')[1] : r.url.split('/').pop();
            return recipeId === id || encodeURIComponent(r.url) === id;
          });
          
          if (foundRecipe) {
            setRecipe(foundRecipe);
            return;
          }
        }
        
        // If we get here, no recipe was found
        throw new Error('Recipe not found');
      } catch (error) {
        console.error('Error fetching recipe:', error);
        setError('Recipe not found. Please try searching again.');
        toast({
          title: 'Recipe Not Found',
          description: 'We couldn\'t find this recipe. It may have expired or been removed.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    };
    
    // Fetch the recipe when the component mounts or when the ID changes
    
    fetchRecipe();
  }, [id, toast]);
  
  const goBack = () => {
    navigate('/recipes');
  };
  
  // Calculate average rating
  const getAverageRating = () => {
    const storedReviews = localStorage.getItem('recipe-reviews');
    if (!storedReviews) return 0;
    
    const allReviews = JSON.parse(storedReviews);
    const recipeReviews = allReviews.filter(r => r.recipeId === id);
    
    if (recipeReviews.length === 0) return 0;
    
    const sum = recipeReviews.reduce((acc, review) => acc + review.rating, 0);
    return sum / recipeReviews.length;
  };
  
  if (loading) {
    return (
      <Container maxW="6xl" py={10}>
        <Button leftIcon={<ChevronLeftIcon />} onClick={goBack} mb={6}>
          Back to Recipes
        </Button>
        <Skeleton height="300px" mb={6} />
        <Skeleton height="30px" mb={3} />
        <Skeleton height="20px" mb={2} />
        <Skeleton height="20px" mb={6} />
        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={8}>
          <GridItem>
            <Skeleton height="30px" mb={3} />
            <Skeleton height="200px" />
          </GridItem>
          <GridItem>
            <Skeleton height="30px" mb={3} />
            <Skeleton height="200px" />
          </GridItem>
        </Grid>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container maxW="6xl" py={10}>
        <Button leftIcon={<ChevronLeftIcon />} onClick={goBack} mb={6}>
          Back to Recipes
        </Button>
        <Alert status="error" mb={6}>
          <AlertIcon />
          {error}
        </Alert>
      </Container>
    );
  }
  
  if (!recipe) {
    return (
      <Container maxW="6xl" py={10}>
        <Button leftIcon={<ChevronLeftIcon />} onClick={goBack} mb={6}>
          Back to Recipes
        </Button>
        <Alert status="warning">
          <AlertIcon />
          Recipe not found. Please try searching for it again.
        </Alert>
      </Container>
    );
  }
  
  const averageRating = getAverageRating();
  
  return (
    <Container maxW="6xl" py={10}>
      <Button leftIcon={<ChevronLeftIcon />} onClick={goBack} mb={6}>
        Back to Recipes
      </Button>
      
      <Box mb={8}>
        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={8} alignItems="start">
          <GridItem>
            <Image 
              src={recipe.image} 
              alt={recipe.label} 
              borderRadius="xl" 
              w="100%" 
              h="auto" 
              objectFit="cover"
              fallback={<Skeleton height="300px" />}
            />
          </GridItem>
          
          <GridItem>
            <Heading size="xl" mb={2}>{recipe.label}</Heading>
            
            <HStack mb={4} wrap="wrap">
              {recipe.cuisineType && (
                <Badge colorScheme="purple" px={3} py={1} borderRadius="full" fontSize="md">
                  {recipe.cuisineType[0]?.charAt(0).toUpperCase() + recipe.cuisineType[0]?.slice(1) || 'Various'} Cuisine
                </Badge>
              )}
              {recipe.healthLabels?.includes('Vegetarian') && (
                <Badge colorScheme="green">Vegetarian</Badge>
              )}
              {recipe.healthLabels?.includes('Vegan') && (
                <Badge colorScheme="green">Vegan</Badge>
              )}
              {recipe.healthLabels?.includes('Gluten-Free') && (
                <Badge colorScheme="orange">Gluten-Free</Badge>
              )}
              {recipe.mealType && (
                <Badge colorScheme="blue">
                  {recipe.mealType[0]?.charAt(0).toUpperCase() + recipe.mealType[0]?.slice(1)}
                </Badge>
              )}
            </HStack>
            
            <HStack mb={6}>
              {Array(5)
                .fill("")
                .map((_, i) => (
                  <StarIcon
                    key={i}
                    color={i < Math.round(averageRating) ? "yellow.400" : "gray.300"}
                  />
                ))}
              <Text ml={2}>
                {averageRating > 0 ? `${averageRating.toFixed(1)} stars` : 'No ratings yet'}
              </Text>
            </HStack>
            
            <HStack mb={4} spacing={8}>
              <VStack align="start">
                <Text fontSize="sm" color="gray.500">Calories</Text>
                <Text fontWeight="bold">{Math.round(recipe.calories || 0)}</Text>
              </VStack>
              
              <VStack align="start">
                <Text fontSize="sm" color="gray.500">Cooking Time</Text>
                <Text fontWeight="bold">
                  {recipe.totalTime ? `${recipe.totalTime} mins` : 'Not specified'}
                </Text>
              </VStack>
              
              <VStack align="start">
                <Text fontSize="sm" color="gray.500">Servings</Text>
                <Text fontWeight="bold">
                  {recipe.yield ? recipe.yield : '4'}
                </Text>
              </VStack>
            </HStack>
            
            <Link href={recipe.url} isExternal>
              <Button rightIcon={<ExternalLinkIcon />} colorScheme="teal" mb={4}>
                View Original Recipe
              </Button>
            </Link>
          </GridItem>
        </Grid>
      </Box>
      
      <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={8} mb={8}>
        <GridItem>
          <Heading size="md" mb={4}>Ingredients</Heading>
          
          {/* Show ingredient amounts if available */}
          {ingredientsList && ingredientsList.length > 0 && (
            <Box mb={4} p={3} bg="orange.50" borderRadius="md">
              <Heading size="sm" mb={3}>Your Ingredient Amounts</Heading>
              <Table variant="simple" size="sm">
                <Tbody>
                  {ingredientsList.map((ingredient, idx) => (
                    <Tr key={idx}>
                      <Td fontWeight="medium">{ingredient.name}</Td>
                      <Td isNumeric>{ingredient.amount} {ingredient.unit}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          )}
          
          <List spacing={2}>
            {recipe.ingredientLines.map((ingredient, index) => (
              <ListItem key={index}>
                <ListIcon as={CheckCircleIcon} color="green.500" />
                {ingredient}
              </ListItem>
            ))}
          </List>
        </GridItem>
        
        <GridItem>
          <Heading size="md" mb={4}>Cuisine Information</Heading>
          <Box p={4} borderWidth="1px" borderRadius="md" bg="gray.50">
            <Flex align="center" mb={3}>
              <Badge colorScheme="purple" mr={2} p={2} fontSize="md">
                {recipe.cuisineType ? recipe.cuisineType[0]?.charAt(0).toUpperCase() + recipe.cuisineType[0]?.slice(1) : 'Various'} Cuisine
              </Badge>
            </Flex>
            <Text mb={3}>
              {recipe.cuisineType 
                ? `This is a delicious ${recipe.cuisineType[0]} recipe that showcases the flavors and cooking techniques typical of ${recipe.cuisineType[0]} cuisine.` 
                : 'This recipe features a blend of international flavors and cooking styles.'}
            </Text>
            {recipe.healthLabels?.includes('Vegetarian') && (
              <Text color="green.600" fontWeight="medium">
                ✓ Suitable for vegetarian diets
              </Text>
            )}
          </Box>
        </GridItem>
      </Grid>
      
      <Divider my={8} />
      
      <ReviewSystem recipeId={id} recipeName={recipe.label} />
      
      <Divider my={8} />
      
      <CommentSection recipeId={id} />
    </Container>
  );
};

export default RecipeDetail; 