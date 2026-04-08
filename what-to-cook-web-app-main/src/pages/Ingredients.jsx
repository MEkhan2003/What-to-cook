import React, { useState, useRef, useEffect } from 'react'
import {
  Box,
  Heading,
  Text,
  Input,
  Button,
  VStack,
  HStack,
  Tag,
  TagLabel,
  TagCloseButton,
  SimpleGrid,
  Card,
  CardBody,
  CardFooter,
  Image,
  Divider,
  Stack,
  Flex,
  Spinner,
  Alert,
  AlertIcon,
  useToast,
  Skeleton,
  List,
  ListItem,
  ListIcon,
  Collapse,
  Badge,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  IconButton,
  useDisclosure,
  Tooltip,
  Checkbox,
  Icon,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverBody,
  PopoverArrow,
  PopoverCloseButton,
  Radio,
  RadioGroup,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Select,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  useColorModeValue,
} from '@chakra-ui/react'
import { CheckCircleIcon, ChevronDownIcon, ChevronUpIcon, WarningIcon, AddIcon, DeleteIcon, InfoIcon, TimeIcon } from '@chakra-ui/icons'
import { searchRecipes } from '../services/api'
import { isValidFoodIngredient, getIngredientSuggestions } from '../utils/ingredientValidator'
import { parseIngredientLine, findBestIngredientMatch, calculateIngredientMatchPercentage } from '../utils/ingredientUtils'
import RecipeDetailModal from '../components/RecipeDetailModal'

// Since ShoppingCartIcon doesn't exist in @chakra-ui/icons, we'll create a custom component for it
const ShoppingCartIcon = (props) => (
  <svg
    width="1em" 
    height="1em" 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M9 22C9.55228 22 10 21.5523 10 21C10 20.4477 9.55228 20 9 20C8.44772 20 8 20.4477 8 21C8 21.5523 8.44772 22 9 22Z"
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    <path
      d="M20 22C20.5523 22 21 21.5523 21 21C21 20.4477 20.5523 20 20 20C19.4477 20 19 20.4477 19 21C19 21.5523 19.4477 22 20 22Z"
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    <path
      d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38755 15.5583C8.75318 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3268 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6"
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
  </svg>
);

const RecipeCard = ({ recipe, userIngredients }) => {
  const [showMore, setShowMore] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Color mode values for dark mode support
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.800', 'white');
  const subtleTextColor = useColorModeValue('gray.600', 'gray.400');
  const matchBg = useColorModeValue('gray.50', 'gray.700');
  
  // Calculate matching ingredients
  const recipeIngredients = recipe.ingredients || [];
  const matchedIngredients = userIngredients.filter(userIngredient => {
    return recipeIngredients.some(recipeIngredient => {
      const parsedRecipeIngredient = parseIngredientLine(recipeIngredient.text || recipeIngredient);
      return findBestIngredientMatch(parsedRecipeIngredient.ingredient, userIngredient) !== null;
    });
  });

  const matchPercentage = calculateIngredientMatchPercentage(matchedIngredients.length, recipeIngredients.length);
  const matchColor = matchPercentage >= 75 ? "green" : matchPercentage >= 50 ? "orange" : "red";

  const handleViewRecipe = () => {
    console.log('[handleViewRecipe] Selected recipe:', recipe);
    console.log('[handleViewRecipe] User ingredients to match:', userIngredients);
    console.log('[handleViewRecipe] Matched ingredients from card:', matchedIngredients);
    setSelectedRecipe(recipe);
    setIsModalOpen(true);
  };

  // Function to handle opening the recipe detail modal
  const openRecipeModal = (recipe) => {
    console.log('Opening recipe modal with recipe:', recipe);
    console.log('Current ingredients being passed for matching:', JSON.stringify(userIngredients));
    setSelectedRecipe(recipe);
    setIsModalOpen(true);
  };

  return (
    <>
      <Card maxW="sm" h="100%" display="flex" flexDirection="column" bg={cardBg} borderColor={borderColor}>
      <Image
        src={recipe.image}
        alt={recipe.label}
        height="200px"
        objectFit="cover"
        fallback={<Skeleton height="200px" />}
      />
      <CardBody>
        <Flex justifyContent="space-between" alignItems="flex-start">
          <Heading size="md" mb={2} color={textColor}>{recipe.label}</Heading>
        </Flex>
        
        {/* Recipe summary information */}
        <HStack spacing={2} mb={3}>
          {recipe.cuisineType && (
            <Badge colorScheme="purple" borderColor={borderColor} borderWidth={1} borderRadius="full">{recipe.cuisineType[0]?.charAt(0).toUpperCase() + recipe.cuisineType[0]?.slice(1)}</Badge>
          )}
          <Badge colorScheme="blue" borderColor={borderColor} borderWidth={1} borderRadius="full">{Math.round(recipe.calories)} cal</Badge>
            {recipe.totalTime > 0 ? (
              <Badge colorScheme="orange" borderColor={borderColor} borderWidth={1} borderRadius="full" display="flex" alignItems="center">
                <Icon as={TimeIcon} mr={1} color={textColor} />
                {recipe.totalTime} min
              </Badge>
            ) : (
              <Badge colorScheme="orange" borderColor={borderColor} borderWidth={1} borderRadius="full" display="flex" alignItems="center">
                <Icon as={TimeIcon} mr={1} color={textColor} />
                ~30 min
              </Badge>
          )}
        </HStack>
        
        {/* Ingredient match indicator */}
        <Box mb={4} bg={matchBg} p={2} borderRadius="md">
          <Flex justifyContent="space-between" alignItems="center" mb={1}>
            <Text fontWeight="bold" fontSize="sm" color={textColor}>Ingredient Match</Text>
              <Badge colorScheme={matchColor} borderColor={borderColor} borderWidth={1} borderRadius="full">
                {matchPercentage}%
            </Badge>
          </Flex>
            <Text fontSize="sm" color={subtleTextColor}>{matchedIngredients.length} of {recipeIngredients.length} ingredients</Text>
        </Box>
        
        {/* Complete Ingredient List Section */}
        <Box>
          <Flex 
            justifyContent="space-between" 
            alignItems="center" 
              onClick={() => setShowMore(!showMore)}
            cursor="pointer"
            bg={matchBg}
            p={2}
            borderRadius="md"
            mb={2}
          >
            <Text fontWeight="bold" color={textColor}>
              Complete Ingredient List
            </Text>
              <Icon as={showMore ? ChevronUpIcon : ChevronDownIcon} color={textColor} />
          </Flex>
          
            <Collapse in={showMore} animateOpacity>
            <Box p={2} bg={matchBg} borderRadius="md" maxH="200px" overflowY="auto">
                {/* Cooking time information */}
                <Box mb={3} p={2} borderRadius="md" bg={matchBg} borderLeft="3px solid" borderColor={matchColor}>
                  <Flex align="center" mb={1}>
                    <Icon as={TimeIcon} color={matchColor} mr={2} />
                    <Text fontWeight="bold" fontSize="sm" color={textColor}>Estimated Cooking Time</Text>
                  </Flex>
                  <Text fontSize="sm" color={subtleTextColor}>
                    {recipe.totalTime > 0 
                      ? `This recipe takes approximately ${recipe.totalTime} minutes to prepare and cook.`
                      : `This recipe likely takes around 30 minutes to prepare and cook.`
                    }
                    {recipe.yield > 1 && ` The original recipe makes ${Math.round(recipe.yield)} servings.`}
                  </Text>
                  <Text fontSize="xs" mt={1} color={subtleTextColor}>
                    Cooking for more people? See full recipe details to adjust servings and cooking time.
                  </Text>
                </Box>
                
              <List spacing={1}>
                  {recipeIngredients.map((ingredient, idx) => {
                  // Check if any of the user's ingredients are in this ingredient line
                    const matchedIngredient = matchedIngredients.find(match => {
                      const matchName = match.name ? match.name.toLowerCase() : match.toLowerCase();
                      return ingredient.text.toLowerCase().includes(matchName);
                    });
                    
                    const isMatched = !!matchedIngredient;
                    const matchInfo = matchedIngredient && matchedIngredient.name ? matchedIngredient : null;
                  
                  return (
                    <ListItem 
                      key={idx} 
                      fontSize="sm"
                      display="flex"
                      alignItems="flex-start"
                    >
                      <ListIcon 
                        as={isMatched ? CheckCircleIcon : WarningIcon} 
                        color={isMatched ? "green.500" : "orange.500"} 
                        mt="3px"
                      />
                      <Text flex="1" color={textColor}>
                          {ingredient.text}
                        {isMatched && (
                          <Badge ml={1} colorScheme="green" fontSize="2xs">
                            Have
                          </Badge>
                        )}
                        {!isMatched && (
                          <Badge ml={1} colorScheme="orange" fontSize="2xs">
                            Need
                          </Badge>
                        )}
                      </Text>
                      {!isMatched && (
                        <IconButton
                          icon={<AddIcon />}
                          size="xs"
                          colorScheme="blue"
                          variant="ghost"
                          aria-label="Add to shopping list"
                          ml={1}
                          onClick={(e) => {
                            e.stopPropagation();
                              console.log("Add missing ingredients to shopping list");
                          }}
                        />
                      )}
                    </ListItem>
                  );
                })}
              </List>
            </Box>
          </Collapse>
        </Box>
      </CardBody>
      <Divider />
      <CardFooter>
          <Button 
            flex={1}
            colorScheme="blue"
            leftIcon={<AddIcon />}
            size="sm"
            onClick={() => console.log("Add missing ingredients to shopping list")}
          >
            Add Missing Ingredients
          </Button>
          <Button 
            flex={1}
            colorScheme="teal"
            ml={2}
            size="sm"
            onClick={handleViewRecipe}
          >
            View Recipe
          </Button>
      </CardFooter>
      </Card>
      
      {isModalOpen && selectedRecipe && (
        <>
          {/* Prepare a clean array of ingredient names */}
          {(() => {
            // Extract just the ingredient names
            const ingredientNames = userIngredients.map(ing => 
              typeof ing === 'object' && ing.name ? ing.name : ing
            ).filter(Boolean);
            
            console.log('[RecipeCard] Prepared ingredient names for modal:', ingredientNames);
            
            return (
              <RecipeDetailModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                recipe={selectedRecipe}
                matchedIngredients={ingredientNames}
              />
            );
          })()}
        </>
      )}
    </>
  );
};

const Ingredients = () => {
  const [ingredients, setIngredients] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [recipes, setRecipes] = useState([])
  const [validationResult, setValidationResult] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [recipesPerPage] = useState(12) // Show 12 recipes per page
  const toast = useToast()
  const [shoppingList, setShoppingList] = useState([])
  const { isOpen: isShoppingListOpen, onOpen: openShoppingList, onClose: closeShoppingList } = useDisclosure()
  const inputRef = useRef(null)

  // Add a ref for scrolling to recipes
  const recipesRef = useRef(null)

  // Scroll to top of recipes when page changes
  useEffect(() => {
    if (recipes.length > 0 && recipesRef.current) {
      window.scrollTo({
        top: recipesRef.current.offsetTop - 100,
        behavior: 'smooth'
      })
    }
  }, [currentPage])

  // Add color mode values for proper dark mode support
  const inputBg = useColorModeValue('white', 'gray.700')
  const inputColor = useColorModeValue('gray.800', 'white')
  const suggestionBg = useColorModeValue('white', 'gray.700')
  const suggestionHoverBg = useColorModeValue('teal.50', 'teal.900')
  const suggestionColor = useColorModeValue('gray.800', 'white')
  const textColor = useColorModeValue('gray.800', 'white')
  const subtleTextColor = useColorModeValue('gray.600', 'gray.400')
  const headingColor = useColorModeValue('teal.600', 'teal.300')
  const drawerBg = useColorModeValue('white', 'gray.800')
  
  const handleInputChange = (e) => {
    const value = e.target.value
    setInputValue(value)
    
    // Clear validation result when input changes
    if (validationResult) {
      setValidationResult(null)
    }
    
    // Get suggestions as user types
    if (value.trim().length >= 2) {
      const newSuggestions = getIngredientSuggestions(value.trim())
      setSuggestions(newSuggestions)
    } else {
      setSuggestions([])
    }
  }

  const validateAndAddIngredient = () => {
    if (inputValue.trim() === '') return
    
    const normalizedInput = inputValue.trim().toLowerCase()
    
    // Check if the ingredient is already added (by name only)
    if (ingredients.some(item => item.name === normalizedInput)) {
      toast({
        title: 'Ingredient already added',
        status: 'warning',
        duration: 2000,
        isClosable: true,
      })
      return
    }
    
    // Validate if the ingredient is a food item
    const validation = isValidFoodIngredient(normalizedInput)
    
    if (validation.isFood && !validation.uncertain) {
      // Valid food ingredient - add it
      const newIngredient = {
        name: normalizedInput
      }
      setIngredients([...ingredients, newIngredient])
    setInputValue('')
      setSuggestions([])
      setValidationResult(null)
    } else if (validation.isFood && validation.uncertain) {
      // Uncertain but might be food - show warning but allow adding
      setValidationResult(validation)
    } else {
      // Not a food item - show warning
      setValidationResult(validation)
    }
  }
  
  const addIngredientAnyway = () => {
    if (inputValue.trim() !== '') {
      const newIngredient = {
        name: inputValue.trim().toLowerCase()
      }
      setIngredients([...ingredients, newIngredient])
      setInputValue('')
      setSuggestions([])
      setValidationResult(null)
    }
  }

  const addSuggestion = (suggestion) => {
    if (!ingredients.some(item => item.name === suggestion)) {
      const newIngredient = {
        name: suggestion
      }
      setIngredients([...ingredients, newIngredient])
      setInputValue('')
      setSuggestions([])
    } else {
      toast({
        title: 'Ingredient already added',
        status: 'warning',
        duration: 2000,
        isClosable: true,
      })
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      validateAndAddIngredient()
    }
  }

  const removeIngredient = (ingredientName) => {
    setIngredients(ingredients.filter((item) => item.name !== ingredientName))
  }

  // Add ingredients to shopping list
  const addToShoppingList = (newIngredients, recipeName) => {
    const itemsToAdd = newIngredients.map(ingredient => ({
      text: ingredient,
      recipe: recipeName,
      completed: false,
      id: Date.now() + Math.random()
    }));
    
    setShoppingList(prev => [...prev, ...itemsToAdd]);
    
    // If there are items being added, make sure the shopping list is visible
    if (itemsToAdd.length > 0 && !isShoppingListOpen) {
      openShoppingList();
    }
  };

  // Toggle shopping list item completion
  const toggleShoppingItem = (id) => {
    setShoppingList(prev => 
      prev.map(item => 
        item.id === id ? {...item, completed: !item.completed} : item
      )
    );
  };

  // Remove item from shopping list
  const removeShoppingItem = (id) => {
    setShoppingList(prev => prev.filter(item => item.id !== id));
  };

  // Clear shopping list
  const clearShoppingList = () => {
    setShoppingList([]);
    toast({
      title: "Shopping list cleared",
      status: "info",
      duration: 2000,
      isClosable: true,
    });
  };

  const findRecipes = async () => {
    if (ingredients.length === 0) {
      toast({
        title: 'Please add at least one ingredient',
        status: 'warning',
        duration: 2000,
        isClosable: true,
      })
      return
    }

    setIsLoading(true)
    // Reset pagination to first page for new search
    setCurrentPage(1)
    
    try {
      // Join all ingredient names with a comma for the API query
      const query = ingredients.map(ing => ing.name).join(', ')
      const data = await searchRecipes(query)
      
      if (data.hits.length === 0) {
        toast({
          title: 'No recipes found',
          description: 'Try different ingredients or fewer restrictions',
          status: 'info',
          duration: 3000,
          isClosable: true,
        })
        setRecipes([])
      } else {
        const allRecipes = data.hits.map(hit => hit.recipe);
        setRecipes(allRecipes);
      }
    } catch (error) {
      toast({
        title: 'Error finding recipes',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      })
      setRecipes([])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box>
      <VStack spacing={6} align="stretch">
        <Flex justify="space-between" align="center">
          <Heading as="h1" color={headingColor} mb={2}>
            What's in Your Kitchen?
          </Heading>
          {shoppingList.length > 0 && (
            <Tooltip label="View Shopping List">
              <Button 
                onClick={openShoppingList} 
                leftIcon={<ShoppingCartIcon />} 
                colorScheme="blue"
                variant="outline"
              >
                Shopping List ({shoppingList.length})
              </Button>
            </Tooltip>
          )}
        </Flex>
        
        <Text fontSize="lg" color={textColor}>
          Enter the ingredients you have with their amounts, and we'll show you what you can cook!
        </Text>

        <Text fontSize="md" color={subtleTextColor} mb={2}>
          Add individual ingredients one at a time (e.g., "chicken" or "tomato"), not complete recipes.
        </Text>

        <Box position="relative">
          <Box>
            <Text mb={1} fontSize="sm" fontWeight="medium">Ingredient</Text>
            <Popover
              isOpen={suggestions.length > 0}
              autoFocus={false}
              placement="bottom-start"
              gutter={2}
            >
              <PopoverTrigger>
                <Flex>
                  <Input
                    placeholder="Add a single ingredient (e.g., chicken, tomato, rice)"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    ref={inputRef}
                    bg={inputBg}
                    color={inputColor}
                    _placeholder={{ color: useColorModeValue('gray.500', 'gray.400') }}
                  />
                  <Button ml={2} colorScheme="teal" onClick={validateAndAddIngredient}>
                    Add
                  </Button>
                </Flex>
              </PopoverTrigger>
              <PopoverContent width="fit-content" maxW="300px" bg={suggestionBg} borderColor={useColorModeValue('gray.200', 'gray.600')}>
                <PopoverBody p={0}>
                  <List spacing={0}>
                    {suggestions.map((suggestion) => (
                      <ListItem 
                        key={suggestion} 
                        py={2} 
                        px={3} 
                        _hover={{ bg: suggestionHoverBg }}
                        cursor="pointer"
                        onClick={() => addSuggestion(suggestion)}
                        color={suggestionColor}
                      >
                        {suggestion}
                      </ListItem>
                    ))}
                  </List>
                </PopoverBody>
              </PopoverContent>
            </Popover>
          </Box>
          
          {/* Validation display */}
          {validationResult && (
            <Alert 
              status={validationResult.uncertain ? 'warning' : validationResult.isFood ? 'success' : 'error'}
              mt={3}
              borderRadius="md"
              bg={useColorModeValue(
                validationResult.uncertain ? 'yellow.50' : validationResult.isFood ? 'green.50' : 'red.50',
                validationResult.uncertain ? 'yellow.900' : validationResult.isFood ? 'green.900' : 'red.900'
              )}
              color={useColorModeValue(
                validationResult.uncertain ? 'yellow.800' : validationResult.isFood ? 'green.800' : 'red.800',
                validationResult.uncertain ? 'yellow.100' : validationResult.isFood ? 'green.100' : 'red.100'
              )}
            >
              <AlertIcon color={useColorModeValue(
                validationResult.uncertain ? 'yellow.500' : validationResult.isFood ? 'green.500' : 'red.500',
                validationResult.uncertain ? 'yellow.200' : validationResult.isFood ? 'green.200' : 'red.200'
              )} />
              <Box flex="1">
                <Text fontWeight="bold">
                  {validationResult.uncertain ? 'Not sure if this is a food ingredient' : 
                   validationResult.isFood ? 'Valid ingredient' : 'This doesn\'t seem to be a food ingredient'}
                </Text>
                <Text fontSize="sm">
                  {validationResult.uncertain ? validationResult.message || 'You can add it anyway if you\'re sure it\'s an ingredient.' : 
                   validationResult.isFood ? validationResult.message || 'This looks like a valid food ingredient.' : 
                   validationResult.message || 'Try a different ingredient name.'}
                </Text>
                
                {validationResult.uncertain && (
                  <Button 
                    size="sm" 
                    colorScheme="yellow" 
                    mt={2}
                    onClick={addIngredientAnyway}
                    _hover={{ bg: useColorModeValue('yellow.600', 'yellow.300') }}
                  >
                    Add Anyway
                  </Button>
                )}
              </Box>
            </Alert>
          )}
        </Box>

        {ingredients.length > 0 && (
          <Box>
            <Text fontWeight="bold" mb={2}>Your ingredients:</Text>
            <Flex wrap="wrap" gap={2}>
              {ingredients.map((ingredient) => (
                <Tag
                  key={ingredient.name}
                  size="lg"
                  borderRadius="full"
                  variant="solid"
                  colorScheme="teal"
                >
                  <TagLabel>
                    {ingredient.name}
                  </TagLabel>
                  <TagCloseButton onClick={() => removeIngredient(ingredient.name)} />
                </Tag>
              ))}
            </Flex>
          </Box>
        )}

        <Button
          colorScheme="teal"
          size="lg"
          onClick={findRecipes}
          isLoading={isLoading}
          loadingText="Finding recipes..."
          mb={6}
        >
          Find Recipes
        </Button>

        {isLoading && (
          <Flex justify="center" py={10}>
            <Spinner size="xl" color="teal.500" />
          </Flex>
        )}

        {!isLoading && recipes.length === 0 && ingredients.length > 0 && (
          <Alert status="info">
            <AlertIcon />
            Click "Find Recipes" to see what you can cook with your ingredients!
          </Alert>
        )}

        {!isLoading && recipes.length > 0 && (
          <Box ref={recipesRef}>
            <Heading as="h2" size="lg" mb={6} textAlign="center" color={headingColor}>
              Recipes with Your Ingredients
            </Heading>
            
            <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing={6} mb={6}>
              {recipes
                .slice((currentPage - 1) * recipesPerPage, currentPage * recipesPerPage)
                .map((recipe) => (
                  <Box 
                    key={recipe.uri} 
                    borderWidth="1px" 
                    borderRadius="lg" 
                    overflow="hidden"
                    boxShadow="md"
                    transition="transform 0.3s"
                    _hover={{ transform: 'translateY(-5px)', boxShadow: 'lg' }}
                    bg={useColorModeValue('white', 'gray.800')}
                    borderColor={useColorModeValue('gray.200', 'gray.700')}
                  >
                    <RecipeCard recipe={recipe} userIngredients={ingredients} />
                  </Box>
                ))}
            </SimpleGrid>
            
            {/* Pagination */}
            {recipes.length > recipesPerPage && (
              <Flex justify="center" mt={8}>
                <HStack>
                  <Button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    isDisabled={currentPage === 1}
                    colorScheme="teal"
                    variant="outline"
                  >
                    Previous
                  </Button>
                  
                  <Text>
                    Page {currentPage} of {Math.ceil(recipes.length / recipesPerPage)}
                  </Text>
                  
                  <Button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    isDisabled={currentPage === Math.ceil(recipes.length / recipesPerPage)}
                    colorScheme="teal"
                    variant="outline"
                  >
                    Next
                  </Button>
                </HStack>
              </Flex>
            )}
          </Box>
        )}
        
        {/* Shopping List Drawer */}
        <Drawer isOpen={isShoppingListOpen} placement="right" onClose={closeShoppingList} size="md">
          <DrawerOverlay />
          <DrawerContent bg={drawerBg}>
            <DrawerCloseButton color={textColor} />
            <DrawerHeader borderBottomWidth="1px" display="flex" justifyContent="space-between" color={textColor}>
              <Text>Shopping List</Text>
              {shoppingList.length > 0 && (
                <Button 
                  size="sm" 
                  colorScheme="red" 
                  variant="outline"
                  onClick={clearShoppingList}
                >
                  Clear All
                </Button>
              )}
            </DrawerHeader>
            <DrawerBody>
              {shoppingList.length === 0 ? (
                <Box textAlign="center" mt={10}>
                  <Text color={subtleTextColor}>Your shopping list is empty.</Text>
                  <Text color={subtleTextColor} mt={2}>
                    Add missing ingredients from recipes to your shopping list.
                  </Text>
                </Box>
              ) : (
                <VStack align="stretch" spacing={4} divider={<Divider />}>
                  {/* Group by recipe */}
                  {Array.from(new Set(shoppingList.map(item => item.recipe))).map(recipeName => (
                    <Box key={recipeName}>
                      <Heading size="sm" mb={2} color={textColor}>{recipeName}</Heading>
                      <List spacing={2}>
                        {shoppingList
                          .filter(item => item.recipe === recipeName)
                          .map(item => (
                            <ListItem 
                              key={item.id} 
                              display="flex" 
                              alignItems="center"
                              bg={useColorModeValue(item.completed ? "gray.50" : "white", item.completed ? "gray.700" : "gray.800")}
                              p={2}
                              borderRadius="md"
                              borderWidth="1px"
                              borderColor={useColorModeValue("gray.200", "gray.600")}
                            >
                              <Checkbox 
                                isChecked={item.completed}
                                onChange={() => toggleShoppingItem(item.id)}
                                colorScheme="green"
                                mr={2}
                              />
                              <Text 
                                flex="1"
                                textDecoration={item.completed ? "line-through" : "none"}
                                color={item.completed ? useColorModeValue("gray.500", "gray.400") : textColor}
                              >
                                {item.text}
                              </Text>
                              <IconButton
                                icon={<DeleteIcon color={useColorModeValue("red.500", "red.300")} />}
                                size="xs"
                                variant="ghost"
                                colorScheme="red"
                                onClick={() => removeShoppingItem(item.id)}
                                aria-label="Remove item"
                              />
                            </ListItem>
                          ))}
                      </List>
                    </Box>
                  ))}
                </VStack>
              )}
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </VStack>
    </Box>
  )
}

export default Ingredients 