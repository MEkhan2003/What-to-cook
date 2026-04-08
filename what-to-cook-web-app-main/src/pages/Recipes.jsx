import { useState, useEffect } from 'react'
import {
  Box,
  Input,
  Button,
  Grid,
  VStack,
  useToast,
  Heading,
  Text,
  Image,
  Skeleton,
  ButtonGroup,
  Tabs,
  TabList,
  Tab,
  Alert,
  AlertIcon,
  Flex,
  Badge,
  Spinner,
  Link as ChakraLink,
  Center,
  HStack,
  SimpleGrid,
  Tooltip,
  IconButton,
} from '@chakra-ui/react'
import { searchRecipes, testApiConnection } from '../services/api'
import { useLocation, useSearchParams, Link, useNavigate } from 'react-router-dom'
import { ExternalLinkIcon, WarningIcon, InfoIcon } from '@chakra-ui/icons'
import RecipeCard from '../components/RecipeCard'

// Sample recipes to use as fallback when API limits are exceeded
const FALLBACK_RECIPES = [
  {
    label: "Vegetarian Pasta Primavera",
    image: "https://www.edamam.com/web-img/a29/a293566f53abc01af0a24627d4454a48.jpg",
    healthLabels: ["Vegetarian", "Vegan"],
    cuisineType: ["italian"],
    mealType: ["lunch", "dinner"],
    calories: 420,
    totalTime: 30,
    ingredientLines: ["8 oz pasta", "2 cups mixed vegetables", "2 tbsp olive oil", "2 cloves garlic", "1/4 cup fresh basil", "Salt and pepper to taste"],
    url: "https://www.edamam.com/recipe/pasta-primavera-1b6dfeaf0988f96b187c7c9bb69a14fa/pasta"
  },
  {
    label: "Classic Chicken Stir Fry",
    image: "https://www.edamam.com/web-img/5a8/5a8e57f9c2b78767f823a8170595168d.jpg",
    healthLabels: [],
    cuisineType: ["asian"],
    mealType: ["dinner"],
    calories: 380,
    totalTime: 25,
    ingredientLines: ["1 lb chicken breast", "2 cups mixed vegetables", "3 tbsp soy sauce", "2 tbsp vegetable oil", "1 tbsp ginger", "2 cloves garlic"],
    url: "https://www.edamam.com/recipe/chicken-stir-fry-8275bb28647abcedef0baaf2dcf34f8b/chicken"
  },
  {
    label: "Vegetable Biryani",
    image: "https://www.edamam.com/web-img/8e8/8e8547a0df74a84bc151c0cb15c5b4fb.jpg",
    healthLabels: ["Vegetarian"],
    cuisineType: ["indian"],
    mealType: ["lunch", "dinner"],
    calories: 360,
    totalTime: 50,
    ingredientLines: ["2 cups basmati rice", "4 cups mixed vegetables", "1 onion", "2 tbsp ghee", "1 tbsp garam masala", "1 tsp turmeric", "1/2 cup yogurt", "Fresh coriander for garnish"],
    url: "https://www.edamam.com/recipe/vegetable-biryani-7f209b0e5582f052a1df5a9d69129a13/biryani"
  },
  {
    label: "Mediterranean Chickpea Salad",
    image: "https://www.edamam.com/web-img/72a/72a9989e3d9e424a383fec07a2560db9.jpg",
    healthLabels: ["Vegetarian", "Vegan", "Gluten-Free"],
    cuisineType: ["mediterranean"],
    mealType: ["lunch"],
    calories: 290,
    totalTime: 15,
    ingredientLines: ["1 can chickpeas", "1 cucumber", "1 bell pepper", "1/2 red onion", "1/4 cup olive oil", "2 tbsp lemon juice", "1 tsp dried oregano", "1/2 cup feta cheese", "Salt and pepper to taste"],
    url: "https://www.edamam.com/recipe/mediterranean-chickpea-salad-9b6ff3c384ecd9c193b9f7c1c6669686/salad"
  },
  {
    label: "Vegan Lentil Soup",
    image: "https://www.edamam.com/web-img/6d0/6d06f4513954b7714072d766cc338a30.jpg",
    healthLabels: ["Vegetarian", "Vegan", "Gluten-Free"],
    cuisineType: ["middle eastern"],
    mealType: ["lunch", "dinner"],
    calories: 320,
    totalTime: 45,
    ingredientLines: ["1 cup lentils", "4 cups vegetable broth", "1 onion", "2 carrots", "2 celery stalks", "2 cloves garlic", "1 tsp cumin", "Salt and pepper to taste"],
    url: "https://www.edamam.com/recipe/lentil-soup-4237f35512d9da28d691f2c3e0cdac8e/lentil"
  },
  {
    label: "Mexican Vegetarian Enchiladas",
    image: "https://www.edamam.com/web-img/486/48608d0c2bbbd5313e5e46b96e9e3b4e.jpg",
    healthLabels: ["Vegetarian"],
    cuisineType: ["mexican"],
    mealType: ["dinner"],
    calories: 410,
    totalTime: 40,
    ingredientLines: ["8 corn tortillas", "2 cups black beans", "1 cup corn", "1 bell pepper", "1 cup enchilada sauce", "1 cup cheese", "1 avocado", "2 tbsp cilantro"],
    url: "https://www.edamam.com/recipe/vegetarian-enchiladas-2a6468f60432cc5fbcbdf56c87ec1d37/enchiladas"
  },
  {
    label: "French Ratatouille",
    image: "https://www.edamam.com/web-img/c1c/c1c40f0727eb206ef32be86dd7af98c0.jpg",
    healthLabels: ["Vegetarian", "Vegan", "Gluten-Free"],
    cuisineType: ["french"],
    mealType: ["dinner"],
    calories: 280,
    totalTime: 60,
    ingredientLines: ["1 eggplant", "2 zucchini", "1 red bell pepper", "1 yellow bell pepper", "1 onion", "3 cloves garlic", "2 tbsp olive oil", "1 can diced tomatoes", "1 tsp herbs de Provence", "Fresh basil"],
    url: "https://www.edamam.com/recipe/ratatouille-63d9d0ca22f40f84b5660213e16c4b15/ratatouille"
  },
  {
    label: "Gluten-Free Breakfast Quinoa Bowl",
    image: "https://www.edamam.com/web-img/3be/3be27643aaa5c8e785a43dadfe7c6c4d.jpg",
    healthLabels: ["Vegetarian", "Gluten-Free"],
    cuisineType: ["american"],
    mealType: ["breakfast"],
    calories: 280,
    totalTime: 20,
    ingredientLines: ["1 cup cooked quinoa", "1/2 cup mixed berries", "1 tbsp honey", "2 tbsp sliced almonds", "1/4 tsp cinnamon"],
    url: "https://www.edamam.com/recipe/quinoa-breakfast-bowl-9673c8f45c9485cace8087a729f99e5f/quinoa"
  }
]; 

const Recipes = () => {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [recipes, setRecipes] = useState([])
  const [filteredRecipes, setFilteredRecipes] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedCuisine, setSelectedCuisine] = useState('all')
  const [showCuisineFilter, setShowCuisineFilter] = useState(true)
  const [searched, setSearched] = useState(false)
  const [apiLimitReached, setApiLimitReached] = useState(false)
  const [testingApi, setTestingApi] = useState(false)
  
  const toast = useToast()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  
  // Handle category from URL params or location state
  useEffect(() => {
    // Check URL search params first
    const categoryParam = searchParams.get('category');
    const cuisineParam = searchParams.get('cuisine');
    
    // Then check location state (from navigation)
    const stateCategory = location.state?.selectedCategory;
    
    if (categoryParam && ['vegetarian', 'non-vegetarian', 'vegan', 'gluten-free', 'breakfast', 'lunch', 'dinner'].includes(categoryParam)) {
      setSelectedCategory(categoryParam);
      
      // If we already have recipes, this will trigger the filter effect
      // If we don't have recipes yet, we'll load some with a category-specific query
      if (recipes.length === 0) {
        setQuery(''); // Clear any existing query
        loadCategorySpecificRecipes(categoryParam, cuisineParam); // Load recipes specific to this category
      }
    } else if (stateCategory && ['vegetarian', 'non-vegetarian', 'vegan', 'gluten-free', 'breakfast', 'lunch', 'dinner'].includes(stateCategory)) {
      setSelectedCategory(stateCategory);
      
      // If we already have recipes, this will trigger the filter effect
      // If we don't have recipes yet, we'll load some with a category-specific query
      if (recipes.length === 0) {
        setQuery(''); // Clear any existing query
        loadCategorySpecificRecipes(stateCategory, cuisineParam); // Load recipes specific to this category
      }
    }
    
    // Set cuisine if provided
    if (cuisineParam) {
      setSelectedCuisine(cuisineParam);
    }
    
    // Clear location state after using it to prevent it from persisting
    if (location.state?.selectedCategory) {
      window.history.replaceState({}, document.title);
    }
  }, [location, searchParams]);

  // Filter recipes based on selected category and cuisine
  useEffect(() => {
    if (recipes.length === 0) {
      setFilteredRecipes([]);
      return;
    }

    // First filter by category
    let filtered = recipes;
    if (selectedCategory !== 'all') {
      filtered = filterRecipesByCategory(recipes, selectedCategory);
    }
    
    // Then filter by cuisine if applicable
    if (selectedCuisine !== 'all') {
      filtered = filterRecipesByCuisine(filtered, selectedCuisine);
    }
    
    setFilteredRecipes(filtered);
  }, [recipes, selectedCategory, selectedCuisine]);

  // Modified function to load recipes specific to a category and cuisine
  const loadCategorySpecificRecipes = async (category, cuisine = null) => {
    setLoading(true);
    setSearched(true);
    
    try {
      // Use category-specific search terms for best results with Edamam
      let searchQuery = 'food';
      
      // Combine category and cuisine if both are specified
      if (cuisine && cuisine !== 'all') {
        if (category !== 'all') {
          searchQuery = `${cuisine} ${category} recipes`;
        } else {
          searchQuery = `${cuisine} recipes`;
        }
      } else {
        switch(category) {
          case 'vegetarian':
            searchQuery = 'vegetarian recipes';
            break;
          case 'vegan':
            searchQuery = 'vegan recipes';
            break;
          case 'non-vegetarian':
            searchQuery = 'meat recipes';
            break;
          case 'gluten-free':
            searchQuery = 'gluten free recipes';
            break;
          case 'breakfast':
            searchQuery = 'breakfast recipes';
            break;
          case 'lunch':
            searchQuery = 'lunch recipes';
            break;
          case 'dinner':
            searchQuery = 'dinner recipes';
            break;
          default:
            searchQuery = 'popular recipes';
        }
      }
      
      // Try to fetch from API
      try {
        const data = await searchRecipes(searchQuery);
        const allRecipes = data.hits.map(hit => hit.recipe);
        setRecipes(allRecipes);
        setApiLimitReached(false);

        // If we got results but none match our filters after filtering,
        // try another search with more specific terms
        if (category !== 'all' && allRecipes.length > 0) {
          const filteredByCategory = filterRecipesByCategory(allRecipes, category);
          if (filteredByCategory.length === 0) {
            // If no recipes match the category, try a more specific search
            try {
              const retryData = await searchRecipes(`${category} recipes`);
              const retryRecipes = retryData.hits.map(hit => hit.recipe);
              setRecipes(retryRecipes);
            } catch (retryError) {
              // If retry fails due to API limits, use fallback recipes
              if (retryError.message.includes('exceeded') || retryError.message.includes('limit')) {
                handleApiLimitError(category, cuisine);
              } else {
                throw retryError;
              }
            }
          } else if (cuisine !== 'all' && cuisine) {
            // If we have category matches but no cuisine matches, try a different search
            const filteredByCuisine = filterRecipesByCuisine(filteredByCategory, cuisine);
            if (filteredByCuisine.length === 0) {
              try {
                const cuisineRetryData = await searchRecipes(`${cuisine} ${category} recipes`);
                const cuisineRetryRecipes = cuisineRetryData.hits.map(hit => hit.recipe);
                setRecipes(cuisineRetryRecipes);
              } catch (cuisineRetryError) {
                if (cuisineRetryError.message.includes('exceeded') || cuisineRetryError.message.includes('limit')) {
                  handleApiLimitError(category, cuisine);
                } else {
                  throw cuisineRetryError;
                }
              }
            }
          }
        }
      } catch (error) {
        // If original fetch fails due to API limits, use fallback recipes
        if (error.message.includes('exceeded') || error.message.includes('limit')) {
          handleApiLimitError(category, cuisine);
        } else {
          throw error;
        }
      }
    } catch (error) {
      toast({
        title: 'Error fetching recipes',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  // New function to handle API limit errors with fallback content
  const handleApiLimitError = (category, cuisine = null) => {
    setApiLimitReached(true);
    
    // Use fallback recipes and filter by category and cuisine
    let fallbackResults = [...FALLBACK_RECIPES];
    
    if (category !== 'all') {
      fallbackResults = filterRecipesByCategory(fallbackResults, category);
    }
    
    if (cuisine && cuisine !== 'all') {
      fallbackResults = filterRecipesByCuisine(fallbackResults, cuisine);
    }
    
    setRecipes(fallbackResults);
    
    // Show a toast notification about using sample data
    toast({
      title: 'API Usage Limit Reached',
      description: 'Using sample recipes instead. The Edamam API has a limit on requests per minute.',
      status: 'warning',
      duration: 5000,
      isClosable: true,
    });
  };

  // Helper function to filter recipes by category
  const filterRecipesByCategory = (recipesList, category) => {
    if (category === 'all') return recipesList;
    
    return recipesList.filter(recipe => {
      // Filter for vegetarian category
      if (category === 'vegetarian') {
        return recipe.healthLabels && recipe.healthLabels.includes('Vegetarian');
      }
      
      // Filter for non-vegetarian category
      if (category === 'non-vegetarian') {
        return !recipe.healthLabels || !recipe.healthLabels.includes('Vegetarian');
      }
      
      // Filter for vegan category
      if (category === 'vegan') {
        return recipe.healthLabels && recipe.healthLabels.includes('Vegan');
      }
      
      // Filter for gluten-free category
      if (category === 'gluten-free') {
        return recipe.healthLabels && recipe.healthLabels.includes('Gluten-Free');
      }
      
      // Filter by meal type (breakfast, lunch, dinner)
      if (category === 'breakfast' || category === 'lunch' || category === 'dinner') {
        return recipe.mealType && recipe.mealType.some(meal => 
          meal.toLowerCase() === category.toLowerCase()
        );
      }
      
      return true;
    });
  };

  // Helper function to filter recipes by cuisine type
  const filterRecipesByCuisine = (recipesList, cuisine) => {
    if (cuisine === 'all') return recipesList;
    
    return recipesList.filter(recipe => 
      recipe.cuisineType && recipe.cuisineType.some(type => 
        type.toLowerCase() === cuisine.toLowerCase()
      )
    );
  };

  // Simple search function without ingredients with amounts
  const handleSearch = async (e, skipValidation = false) => {
    if (e) e.preventDefault(); // Handle form submission if event exists
    
    // Simple search
    const searchText = query.trim();
    
    if (!skipValidation && !searchText) {
      toast({
        title: 'Please enter ingredients or keywords',
        status: 'warning',
        duration: 2000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);
    setSearched(true);
    
    try {
      let searchQuery = searchText || 'popular recipes';
      
      if (selectedCuisine !== 'all') {
        searchQuery = `${selectedCuisine} ${searchQuery}`;
      }
      
      try {
        const data = await searchRecipes(searchQuery);
        const allRecipes = data.hits.map(hit => hit.recipe);
        setRecipes(allRecipes);
        setApiLimitReached(false);
        
        applyFilters(allRecipes);
      } catch (error) {
        if (error.message.includes('exceeded') || error.message.includes('limit')) {
          handleApiLimitError(selectedCategory, selectedCuisine);
        } else {
          throw error;
        }
      }
    } catch (error) {
      toast({
        title: 'Error fetching recipes',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      })
      setRecipes([])
    } finally {
      setLoading(false)
    }
  };

  // Helper function to apply filters
  const applyFilters = (recipes) => {
    let filtered = recipes;
    
    // Apply category filter if needed
    if (selectedCategory !== 'all') {
      filtered = filterRecipesByCategory(filtered, selectedCategory);
      
      // If no results after category filtering, try a more specific search
      if (filtered.length === 0 && recipes.length > 0) {
        loadCategorySpecificRecipes(selectedCategory, selectedCuisine);
        return;
      }
    }
    
    // Apply cuisine filter if needed
    if (selectedCuisine !== 'all') {
      filtered = filterRecipesByCuisine(filtered, selectedCuisine);
      
      // If no results after cuisine filtering, try a more specific search
      if (filtered.length === 0 && recipes.length > 0) {
        loadCategorySpecificRecipes(selectedCategory, selectedCuisine);
        return;
      }
    }
  };

  // When category tab changes, handle the change
  const handleCategoryChange = (index) => {
    const categories = ['all', 'vegetarian', 'non-vegetarian', 'vegan', 'gluten-free', 'breakfast', 'lunch', 'dinner'];
    const newCategory = categories[index];
    setSelectedCategory(newCategory);
    
    // If we already have recipes but none match the selected category,
    // load recipes specific to this category
    if (recipes.length > 0) {
      const filtered = filterRecipesByCategory(recipes, newCategory);
      if (filtered.length === 0) {
        loadCategorySpecificRecipes(newCategory, selectedCuisine);
      }
    }
  };

  // When cuisine tab changes, handle the change
  const handleCuisineChange = (index) => {
    const cuisines = ['all', 'indian', 'asian', 'mediterranean', 'italian', 'american', 'middle eastern', 'mexican', 'french'];
    const newCuisine = cuisines[index];
    setSelectedCuisine(newCuisine);
    
    // If specific cuisine is selected, we might want to load more relevant results
    if (newCuisine !== 'all') {
      loadCategorySpecificRecipes(selectedCategory, newCuisine);
    }
  };

  // Generate statistics for each category
  const getCategoryCounts = () => {
    if (recipes.length === 0) return {};
    
    return {
      all: recipes.length,
      vegetarian: recipes.filter(recipe => 
        recipe.healthLabels && recipe.healthLabels.includes('Vegetarian')
      ).length,
      'non-vegetarian': recipes.filter(recipe => 
        !recipe.healthLabels || !recipe.healthLabels.includes('Vegetarian')
      ).length,
      vegan: recipes.filter(recipe => 
        recipe.healthLabels && recipe.healthLabels.includes('Vegan')
      ).length,
      'gluten-free': recipes.filter(recipe => 
        recipe.healthLabels && recipe.healthLabels.includes('Gluten-Free')
      ).length,
      breakfast: recipes.filter(recipe => 
        recipe.mealType && recipe.mealType.some(meal => meal.toLowerCase() === 'breakfast')
      ).length,
      lunch: recipes.filter(recipe => 
        recipe.mealType && recipe.mealType.some(meal => meal.toLowerCase() === 'lunch')
      ).length,
      dinner: recipes.filter(recipe => 
        recipe.mealType && recipe.mealType.some(meal => meal.toLowerCase() === 'dinner')
      ).length
    };
  };
  
  const categoryCounts = getCategoryCounts();

  // Helper to get the index for the selected category tab
  const getCategoryTabIndex = () => {
    const categories = ['all', 'vegetarian', 'non-vegetarian', 'vegan', 'gluten-free', 'breakfast', 'lunch', 'dinner'];
    return categories.indexOf(selectedCategory);
  };

  // Helper to get the index for the selected cuisine tab
  const getCuisineTabIndex = () => {
    const cuisines = ['all', 'indian', 'asian', 'mediterranean', 'italian', 'american', 'middle eastern', 'mexican', 'french'];
    return cuisines.indexOf(selectedCuisine);
  };

  // Handle keyboard events in search box
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch(null); // Pass null since we're handling submission manually
    }
  };

  // Test API connection
  const handleTestApiConnection = async () => {
    setTestingApi(true);
    try {
      const isConnected = await testApiConnection();
      if (isConnected) {
        toast({
          title: 'API Connection Successful',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      } else {
        toast({
          title: 'API Connection Failed',
          description: 'Unable to connect to the recipe API',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: 'API Connection Failed',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setTestingApi(false);
    }
  };

  return (
    <Box p={4}>
      <Flex direction="column" maxW="1200px" mx="auto" gap={8}>
        <Heading as="h1" size="2xl" mb={2}>
          Find Perfect Recipes
        </Heading>
        <Text fontSize="lg" color="gray.600" mb={6}>
          Search from thousands of recipes by entering ingredients or keywords
        </Text>
        
        {apiLimitReached && (
          <Alert status="warning" mb={6} borderRadius="lg">
            <AlertIcon />
            <Box>
              <Text fontWeight="bold">
                API Rate Limit Reached
              </Text>
              <Text fontSize="sm" mt={1}>
                Try again in a minute or use another search term.
              </Text>
            </Box>
          </Alert>
        )}
        
      <Box w="100%" maxW="600px">
          <HStack mb={4} justifyContent="flex-end">
            <Button
              size="sm"
              colorScheme="blue"
              onClick={handleTestApiConnection}
              isLoading={testingApi}
            >
              Test API Connection
            </Button>
          </HStack>
          
          <Box>
        <form onSubmit={handleSearch}>
          <Grid templateColumns="1fr auto" gap={4}>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
                  placeholder="Search by keyword or ingredients (e.g., chicken, rice)"
              size="lg"
              isDisabled={loading}
            />
            <Button
              type="submit"
              colorScheme="teal"
              size="lg"
              isLoading={loading}
              loadingText="Searching"
            >
              Search
            </Button>
          </Grid>
        </form>
          </Box>
      </Box>

      {loading ? (
        <Grid templateColumns="repeat(auto-fill, minmax(300px, 1fr))" gap={6} w="100%">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height="400px" borderRadius="lg" />
          ))}
        </Grid>
      ) : recipes.length > 0 ? (
          <>
            <Box w="100%" mb={6}>
              <Heading as="h2" size="lg" mb={4}>
                Recipe Categories:
              </Heading>
              
              <Tabs 
                variant="soft-rounded" 
                colorScheme="teal" 
                onChange={handleCategoryChange}
                defaultIndex={getCategoryTabIndex()}
                mb={4}
              >
                <TabList overflowX="auto" py={2} flexWrap={{base: "nowrap", md: "wrap"}}>
                  <Tab>All ({categoryCounts.all || 0})</Tab>
                  <Tab>Vegetarian ({categoryCounts.vegetarian || 0})</Tab>
                  <Tab>Non-Vegetarian ({categoryCounts['non-vegetarian'] || 0})</Tab>
                  <Tab>Vegan ({categoryCounts.vegan || 0})</Tab>
                  <Tab>Gluten-Free ({categoryCounts['gluten-free'] || 0})</Tab>
                  <Tab>Breakfast ({categoryCounts.breakfast || 0})</Tab>
                  <Tab>Lunch ({categoryCounts.lunch || 0})</Tab>
                  <Tab>Dinner ({categoryCounts.dinner || 0})</Tab>
                </TabList>
              </Tabs>
              
              {showCuisineFilter && (
                <Tabs 
                  variant="soft-rounded" 
                  colorScheme="purple"
                  onChange={handleCuisineChange}
                  defaultIndex={getCuisineTabIndex()}
                >
                  <TabList overflowX="auto" py={2} flexWrap={{base: "nowrap", md: "wrap"}}>
                    <Tab>All Cuisines</Tab>
                    <Tab>Indian</Tab>
                    <Tab>Asian</Tab>
                    <Tab>Mediterranean</Tab>
                    <Tab>Italian</Tab>
                    <Tab>American</Tab>
                    <Tab>Middle Eastern</Tab>
                    <Tab>Mexican</Tab>
                    <Tab>French</Tab>
                  </TabList>
                </Tabs>
              )}
            </Box>
            
            <SimpleGrid columns={{base: 1, md: 2, lg: 3}} spacing={6} w="100%">
              {filteredRecipes.map((recipe, index) => (
            <RecipeCard key={index} recipe={recipe} />
          ))}
            </SimpleGrid>
            
            {filteredRecipes.length === 0 && (
              <Alert status="info" borderRadius="md" mt={4}>
                <AlertIcon />
                <Box>
                  <Text fontWeight="bold">No recipes match the selected filters</Text>
                  <Text>Try selecting different categories or cuisines</Text>
                </Box>
              </Alert>
            )}
          </>
        ) : searched ? (
          <Center p={8} borderWidth="1px" borderRadius="lg" w="100%">
            <VStack>
              <Heading size="md">No recipes found</Heading>
              <Text>Try searching with different keywords or ingredients</Text>
            </VStack>
          </Center>
        ) : (
          <Center p={8} borderWidth="1px" borderRadius="lg" w="100%">
            <VStack>
              <Heading size="md">Search for recipes above</Heading>
              <Text>Enter ingredients or keywords to find delicious recipes</Text>
    </VStack>
          </Center>
        )}
      </Flex>
    </Box>
  )
}

export default Recipes 