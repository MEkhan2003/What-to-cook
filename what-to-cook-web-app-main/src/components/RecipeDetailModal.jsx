import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  Text,
  Image,
  Box,
  Badge,
  Flex,
  VStack,
  HStack,
  Divider,
  List,
  ListItem,
  ListIcon,
  Link,
  SimpleGrid,
  Heading,
  Skeleton,
  IconButton,
} from '@chakra-ui/react';
import { ExternalLinkIcon, CheckCircleIcon, TimeIcon, CalendarIcon, MinusIcon, AddIcon } from '@chakra-ui/icons';

const RecipeDetailModal = ({ isOpen, onClose, recipe, matchedIngredients = [] }) => {
  if (!recipe) return null;
  
  // Initialize servings state
  const [servings, setServings] = useState(recipe.yield ? Math.round(recipe.yield) : 4);
  const [originalServings] = useState(recipe.yield ? Math.round(recipe.yield) : 4);
  
  // Process recipe data to handle ingredient matching and quantity adjustments
  const [processedRecipe, setProcessedRecipe] = useState(null);
  
  // Debug logs for every prop
  console.log('[RecipeDetailModal] Recipe received:', recipe);
  console.log('[RecipeDetailModal] Recipe.ingredients:', recipe.ingredients);
  console.log('[RecipeDetailModal] User ingredients received:', matchedIngredients);
  console.log('[RecipeDetailModal] User ingredients format:', 
    Array.isArray(matchedIngredients) 
      ? matchedIngredients.map(ing => ({
          type: typeof ing,
          hasName: ing && typeof ing === 'object' ? 'name' in ing : false,
          value: ing && typeof ing === 'object' && ing.name ? ing.name : ing
        }))
      : 'Not an array'
  );
  console.log('[RecipeDetailModal] Original servings:', originalServings, 'Current servings:', servings);
  
  // Process the recipe once when component mounts and whenever recipe, servings, or matchedIngredients change
  useEffect(() => {
    // Debug data to identify the exact issue
    const debugData = () => {
      console.group('RecipeDetailModal Debug');
      console.log('Recipe prop type:', typeof recipe, recipe ? 'exists' : 'null');
      console.log('matchedIngredients prop type:', typeof matchedIngredients);
      console.log('matchedIngredients length:', matchedIngredients ? matchedIngredients.length : 'N/A');
      console.log('matchedIngredients first few items:', matchedIngredients ? matchedIngredients.slice(0, 3) : 'N/A');
      
      if (Array.isArray(matchedIngredients)) {
        const sampledIngredients = matchedIngredients.slice(0, 5).map(ing => {
          if (typeof ing === 'object' && ing !== null) {
            return { type: 'object', name: ing.name, keys: Object.keys(ing) };
          } else {
            return { type: typeof ing, value: ing };
          }
        });
        console.log('Sampled ingredients data:', sampledIngredients);
      }
      console.groupEnd();
    };
    
    debugData();
    setProcessedRecipe(processRecipe(recipe));
  }, [recipe, servings, matchedIngredients]);
  
  // Calculate the ratio based on desired servings
  const servingsRatio = servings / originalServings;
  
  const processRecipe = (recipe) => {
    if (!recipe) return null;

    // Deep clone the recipe to avoid modifying the original object
    const processedRecipe = JSON.parse(JSON.stringify(recipe));
    
    // Make sure the recipe has ingredientLines, if not, create from ingredients
    if (!processedRecipe.ingredientLines || processedRecipe.ingredientLines.length === 0) {
      if (processedRecipe.ingredients && processedRecipe.ingredients.length > 0) {
        processedRecipe.ingredientLines = processedRecipe.ingredients.map(ing => 
          ing.text || (ing.food ? `${ing.quantity || ''} ${ing.measure || ''} ${ing.food}`.trim() : ing)
        );
      }
    }
    
    // Make sure the recipe has ingredients, if not, try to extract from ingredientLines
    if (!processedRecipe.ingredients || processedRecipe.ingredients.length === 0) {
      processedRecipe.ingredients = [];
    }
    
    // Calculate cooking time based on the number of people
    processedRecipe.totalTime = Math.round((recipe.totalTime || 30) * (servings / (recipe.yield || 4)));
    
    // Process ingredient lines
    if (processedRecipe.ingredientLines) {
      processedRecipe.ingredientLines = processedRecipe.ingredientLines.map(line => {
        return adjustIngredientQuantity(line, recipe.yield || 4, servings);
      });
    }
    
    // Process structured ingredients array if it exists
    if (processedRecipe.ingredients) {
      processedRecipe.ingredients = processedRecipe.ingredients.map(ingredient => {
        if (ingredient.quantity) {
          ingredient.quantity = (ingredient.quantity * servings) / (recipe.yield || 4);
          // Round to 2 decimal places for readability
          ingredient.quantity = Math.round(ingredient.quantity * 100) / 100;
        }
        return ingredient;
      });
    }
    
    // Match user ingredients if available
    let userIngredientsLower = [];
    
    if (matchedIngredients && matchedIngredients.length > 0) {
      console.log('[ProcessRecipe] Starting ingredient matching...');
      console.log('[ProcessRecipe] Matched ingredients received:', matchedIngredients);
      
      // Get ingredient names with special handling for different formats
      for (let i = 0; i < matchedIngredients.length; i++) {
        const ing = matchedIngredients[i];
        if (ing === null || ing === undefined) continue;
        
        if (typeof ing === 'object' && ing.name) {
          userIngredientsLower.push(ing.name.toLowerCase().trim());
          console.log(`[ProcessRecipe] Added object ingredient ${i}: ${ing.name}`);
        } else if (typeof ing === 'string') {
          userIngredientsLower.push(ing.toLowerCase().trim());
          console.log(`[ProcessRecipe] Added string ingredient ${i}: ${ing}`);
        } else {
          console.log(`[ProcessRecipe] Skipped invalid ingredient ${i}:`, ing);
        }
      }
      
      console.log('[ProcessRecipe] Final user ingredients to match:', userIngredientsLower);
      
      // If no valid ingredients were found, log an error
      if (userIngredientsLower.length === 0) {
        console.error('[ProcessRecipe] No valid ingredients found in matchedIngredients array');
      } else {
        // Match against recipe ingredients
        if (processedRecipe.ingredients && processedRecipe.ingredients.length > 0) {
          let matchCount = 0;
          
          for (let i = 0; i < processedRecipe.ingredients.length; i++) {
            const ingredient = processedRecipe.ingredients[i];
            
            // Get the food name to match against
            let foodName = '';
            if (ingredient.food) {
              foodName = ingredient.food.toLowerCase().trim();
            } else if (ingredient.text) {
              foodName = ingredient.text.toLowerCase().trim();
            }
            
            if (!foodName) {
              console.log(`[ProcessRecipe] No food name found for ingredient ${i}`);
              continue;
            }
            
            // Look for matches
            let isMatched = false;
            let matchedWith = '';
            
            for (const userIng of userIngredientsLower) {
              // Try exact match first
              if (foodName === userIng) {
                isMatched = true;
                matchedWith = userIng;
                console.log(`[ProcessRecipe] EXACT MATCH: "${foodName}" = "${userIng}"`);
                break;
              }
              // Then try contains match
              else if (foodName.includes(userIng) || userIng.includes(foodName)) {
                isMatched = true;
                matchedWith = userIng;
                console.log(`[ProcessRecipe] PARTIAL MATCH: "${foodName}" ~ "${userIng}"`);
                break;
              }
            }
            
            // Set the matched property
            ingredient.isMatched = isMatched;
            if (isMatched) {
              matchCount++;
            }
          }
          
          console.log(`[ProcessRecipe] Matched ${matchCount} out of ${processedRecipe.ingredients.length} ingredients`);
        }
      }
    } else {
      console.log('No user ingredients available for matching');
    }
    
    // Match against ingredient lines as fallback
    if (processedRecipe.ingredientLines && processedRecipe.ingredientLines.length > 0 && userIngredientsLower.length > 0) {
      processedRecipe.matchedIngredientLines = [];
      let matchCount = 0;
      
      for (let i = 0; i < processedRecipe.ingredientLines.length; i++) {
        const line = processedRecipe.ingredientLines[i];
        const lineLower = line.toLowerCase();
        let isMatched = false;
        let matchedWith = '';
        
        // Try to match each ingredient line against user ingredients
        for (const userIng of userIngredientsLower) {
          if (lineLower.includes(userIng)) {
            isMatched = true;
            matchedWith = userIng;
            console.log(`[ProcessRecipe] LINE MATCH: "${line}" contains "${userIng}"`);
            break;
          }
        }
        
        processedRecipe.matchedIngredientLines.push({ line, isMatched });
        if (isMatched) matchCount++;
      }
      
      console.log(`[ProcessRecipe] Matched ${matchCount} out of ${processedRecipe.ingredientLines.length} ingredient lines`);
    }
    
    return processedRecipe;
  };

  const adjustIngredientQuantity = (ingredientLine, originalYield, newServings) => {
    try {
      const regex = /(\d+[\d\/\.\s]*)\s*([a-zA-Z]+)\s+(.+)/;
      const match = ingredientLine.match(regex);
      
      if (match) {
        const [, quantity, unit, rest] = match;
        // Convert fractions to decimals
        const parsedQuantity = quantity.includes('/') 
          ? eval(quantity.replace(' ', '+')) 
          : parseFloat(quantity);
        
        // Calculate new quantity based on serving size
        const newQuantity = (parsedQuantity * newServings) / originalYield;
        
        // Format the new quantity
        let formattedQuantity;
        if (newQuantity < 1 && newQuantity > 0) {
          // Convert to fraction for small quantities
          if (Math.abs(newQuantity - 0.25) < 0.05) {
            formattedQuantity = '1/4';
          } else if (Math.abs(newQuantity - 0.33) < 0.05) {
            formattedQuantity = '1/3';
          } else if (Math.abs(newQuantity - 0.5) < 0.05) {
            formattedQuantity = '1/2';
          } else if (Math.abs(newQuantity - 0.66) < 0.05) {
            formattedQuantity = '2/3';
          } else if (Math.abs(newQuantity - 0.75) < 0.05) {
            formattedQuantity = '3/4';
          } else {
            formattedQuantity = newQuantity.toFixed(1);
          }
        } else {
          // Round to nearest quarter for larger quantities
          const rounded = Math.round(newQuantity * 4) / 4;
          if (rounded === Math.floor(rounded)) {
            formattedQuantity = rounded.toString();
          } else {
            const wholePart = Math.floor(rounded);
            const fractionPart = rounded - wholePart;
            
            let fractionString;
            if (Math.abs(fractionPart - 0.25) < 0.05) {
              fractionString = '1/4';
            } else if (Math.abs(fractionPart - 0.5) < 0.05) {
              fractionString = '1/2';
            } else if (Math.abs(fractionPart - 0.75) < 0.05) {
              fractionString = '3/4';
            } else {
              fractionString = '';
            }
            
            formattedQuantity = wholePart > 0 
              ? `${wholePart} ${fractionString}`.trim() 
              : fractionString;
          }
        }
        
        return `${formattedQuantity} ${unit} ${rest}`;
      }
      return ingredientLine; // Return original if no match
    } catch (error) {
      console.error("Error adjusting ingredient quantity:", error);
      return ingredientLine; // Return original on error
    }
  };
  
  // Function to calculate estimated cooking time based on servings ratio
  const calculateCookingTime = (baseTime, ratio) => {
    // If no base time is provided, use a default of 30 minutes
    if (!baseTime || baseTime === 0) {
      baseTime = 30;
    }
    
    // Cooking time doesn't scale linearly with servings
    // We use a square root relationship as an approximation:
    // More servings = more time, but at a decreasing rate
    const timeAdjustmentFactor = Math.sqrt(ratio);
    
    // Apply adjustment with some constraints
    let adjustedTime = Math.round(baseTime * timeAdjustmentFactor);
    
    // Ensure the time doesn't go below 70% of the original time
    // for smaller serving sizes
    if (ratio < 1) {
      adjustedTime = Math.max(adjustedTime, Math.round(baseTime * 0.7));
    }
    
    // Ensure the time doesn't increase more than 50% for larger servings
    if (ratio > 1) {
      adjustedTime = Math.min(adjustedTime, Math.round(baseTime * 1.5));
    }
    
    return adjustedTime;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" scrollBehavior="inside">
      <ModalOverlay backdropFilter="blur(4px)" />
      <ModalContent>
        <ModalHeader 
          bg="teal.500" 
          color="white" 
          borderTopRadius="md"
          py={3}
        >
          {recipe.label}
        </ModalHeader>
        <ModalCloseButton color="white" />

        <ModalBody p={0}>
          {!processedRecipe ? (
            <Box p={6}>
              <Skeleton height="200px" mb={4} />
              <Skeleton height="20px" mb={2} />
              <Skeleton height="20px" mb={2} />
              <Skeleton height="20px" mb={2} />
              <Skeleton height="20px" mb={2} />
              <Skeleton height="20px" mb={2} />
            </Box>
          ) : (
            <>
              {/* Recipe Image */}
              <Image
                src={processedRecipe.image || recipe.image || ''}
                alt={processedRecipe.label || recipe.label || 'Recipe Image'}
                height={{ base: "200px", md: "300px" }}
                width="100%"
                objectFit="cover"
                fallback={<Skeleton height={{ base: "200px", md: "300px" }} width="100%" />}
              />
              
              {/* Recipe Info Section */}
              <Box p={6}>
                {/* Servings adjuster */}
                <Box mb={6} p={4} borderRadius="md" bg="teal.50">
                  <Heading size="sm" mb={3}>Adjust Servings & Cooking Time</Heading>
                  <Flex align="center" mb={3}>
                    <Text mr={4} fontWeight="medium">Cooking for how many people?</Text>
                    <HStack>
                      <IconButton 
                        icon={<MinusIcon />} 
                        size="sm" 
                        colorScheme="teal" 
                        variant="outline"
                        isDisabled={servings <= 1}
                        onClick={() => setServings(prev => Math.max(1, prev - 1))}
                        aria-label="Decrease servings"
                      />
                      <Text fontWeight="bold" mx={2}>{servings} {servings === 1 ? 'person' : 'people'}</Text>
                      <IconButton 
                        icon={<AddIcon />} 
                        size="sm" 
                        colorScheme="teal" 
                        variant="outline"
                        onClick={() => setServings(prev => prev + 1)}
                        aria-label="Increase servings"
                      />
                    </HStack>
                    {servings !== originalServings && (
                      <Button 
                        size="xs" 
                        ml={4} 
                        onClick={() => setServings(originalServings)}
                        colorScheme="teal"
                        variant="ghost"
                      >
                        Reset
                      </Button>
                    )}
                  </Flex>
                  
                  {/* Estimated cooking time information */}
                  <Box 
                    p={3} 
                    bg="white" 
                    borderRadius="md" 
                    borderLeft="4px solid" 
                    borderColor="orange.400"
                    mt={2}
                  >
                    <Flex align="center" mb={1}>
                      <TimeIcon color="orange.500" mr={2} />
                      <Heading size="sm">Estimated Cooking Time</Heading>
                    </Flex>
                    <Text fontWeight="medium" fontSize="xl" color="orange.500" mb={1}>
                      {calculateCookingTime(processedRecipe.totalTime, servingsRatio)} minutes
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      {servings > originalServings 
                        ? `Adding ${servings - originalServings} more ${servings - originalServings === 1 ? 'person' : 'people'} may increase preparation and cooking time.`
                        : servings < originalServings
                          ? `Cooking for fewer people may reduce preparation and cooking time slightly.`
                          : `Estimated time for the original recipe.`
                      }
                    </Text>
                  </Box>
                  
                  <Text fontSize="sm" mt={3} color="gray.600">
                    Original recipe is for {originalServings} {originalServings === 1 ? 'person' : 'people'}. Adjust servings to see updated ingredient quantities.
                  </Text>
                </Box>
                
                {/* Recipe Stats */}
                <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={6}>
                  <Box textAlign="center" p={3} bg="gray.50" borderRadius="md">
                    <Text fontSize="sm" color="gray.500">Calories</Text>
                    <Text fontWeight="bold">{Math.round(processedRecipe.calories * servingsRatio)}</Text>
                  </Box>
                  
                  <Box textAlign="center" p={3} bg="gray.50" borderRadius="md">
                    <Text fontSize="sm" color="gray.500">Cook Time</Text>
                    <Text fontWeight="bold">
                      {processedRecipe.totalTime > 0 
                        ? `${calculateCookingTime(processedRecipe.totalTime, servingsRatio)} min` 
                        : 'N/A'}
                    </Text>
                  </Box>
                  
                  <Box textAlign="center" p={3} bg="gray.50" borderRadius="md">
                    <Text fontSize="sm" color="gray.500">Servings</Text>
                    <Text fontWeight="bold">{servings}</Text>
                  </Box>
                  
                  <Box textAlign="center" p={3} bg="gray.50" borderRadius="md">
                    <Text fontSize="sm" color="gray.500">Cuisine</Text>
                    <Text fontWeight="bold">{processedRecipe.cuisineType ? processedRecipe.cuisineType[0] : 'Various'}</Text>
                  </Box>
                </SimpleGrid>
                
                {/* Diet Labels */}
                {(processedRecipe.dietLabels?.length > 0 || processedRecipe.healthLabels?.length > 0) && (
                  <Box mb={6}>
                    <Heading size="md" mb={3}>Diet & Health</Heading>
                    <Flex flexWrap="wrap" gap={2}>
                      {processedRecipe.dietLabels?.map(label => (
                        <Badge key={label} colorScheme="green" p={1}>
                          {label}
                        </Badge>
                      ))}
                      
                      {processedRecipe.healthLabels?.filter(label => 
                        ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Low-Sugar', 'Keto', 'Paleo'].includes(label)
                      ).map(label => (
                        <Badge key={label} colorScheme="purple" p={1}>
                          {label}
                        </Badge>
                      ))}
                    </Flex>
                  </Box>
                )}

                {/* Ingredients */}
                <Box mb={4}>
                  <Text fontWeight="bold" fontSize="lg" mb={2}>
                    Ingredients:
                  </Text>
                  <List spacing={2}>
                    {processedRecipe.ingredients && processedRecipe.ingredients.length > 0 ? (
                      processedRecipe.ingredients.map((ingredient, index) => (
                        <ListItem key={index} display="flex" alignItems="center">
                          <Text>
                            {ingredient.quantity && !isNaN(ingredient.quantity) 
                              ? `${ingredient.quantity} ${ingredient.measure || ''} ${ingredient.food}` 
                              : ingredient.text || ingredient.food}
                          </Text>
                          {ingredient.isMatched && (
                            <Badge ml={2} colorScheme="green">
                              You have this
                            </Badge>
                          )}
                        </ListItem>
                      ))
                    ) : processedRecipe.matchedIngredientLines ? (
                      processedRecipe.matchedIngredientLines.map((item, index) => (
                        <ListItem key={index} display="flex" alignItems="center">
                          <Text>{item.line}</Text>
                          {item.isMatched && (
                            <Badge ml={2} colorScheme="green">
                              You have this
                            </Badge>
                          )}
                        </ListItem>
                      ))
                    ) : (
                      processedRecipe.ingredientLines && processedRecipe.ingredientLines.map((line, index) => (
                        <ListItem key={index}>
                          <Text>{line}</Text>
                        </ListItem>
                      ))
                    )}
                  </List>
                </Box>
                
                {/* Preparation - Show message since we don't have detailed steps */}
                <Box mb={6}>
                  <Heading size="md" mb={3}>Preparation</Heading>
                  <Text>
                    For detailed preparation instructions, please visit the original recipe source.
                  </Text>
                  <Link 
                    href={processedRecipe.url || recipe.url} 
                    isExternal 
                    color="teal.500"
                    display="inline-flex"
                    alignItems="center"
                    mt={2}
                  >
                    View Original Recipe <ExternalLinkIcon mx={1} />
                  </Link>
                </Box>

                {/* Nutrition Info - Limited information available */}
                <Box mb={6}>
                  <Heading size="md" mb={3}>Nutrition Information</Heading>
                  <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
                    <Box p={3} borderRadius="md" border="1px" borderColor="gray.200">
                      <Text fontSize="sm" color="gray.500">Total Calories</Text>
                      <Text fontWeight="bold">{Math.round(processedRecipe.calories * servingsRatio)}</Text>
                    </Box>
                    
                    {processedRecipe.totalNutrients?.PROCNT && (
                      <Box p={3} borderRadius="md" border="1px" borderColor="gray.200">
                        <Text fontSize="sm" color="gray.500">Protein</Text>
                        <Text fontWeight="bold">
                          {Math.round(processedRecipe.totalNutrients.PROCNT.quantity * servingsRatio)}
                          {processedRecipe.totalNutrients.PROCNT.unit}
                        </Text>
                      </Box>
                    )}
                    
                    {processedRecipe.totalNutrients?.FAT && (
                      <Box p={3} borderRadius="md" border="1px" borderColor="gray.200">
                        <Text fontSize="sm" color="gray.500">Fat</Text>
                        <Text fontWeight="bold">
                          {Math.round(processedRecipe.totalNutrients.FAT.quantity * servingsRatio)}
                          {processedRecipe.totalNutrients.FAT.unit}
                        </Text>
                      </Box>
                    )}
                    
                    {processedRecipe.totalNutrients?.CHOCDF && (
                      <Box p={3} borderRadius="md" border="1px" borderColor="gray.200">
                        <Text fontSize="sm" color="gray.500">Carbs</Text>
                        <Text fontWeight="bold">
                          {Math.round(processedRecipe.totalNutrients.CHOCDF.quantity * servingsRatio)}
                          {processedRecipe.totalNutrients.CHOCDF.unit}
                        </Text>
                      </Box>
                    )}
                  </SimpleGrid>
                </Box>
              </Box>
            </>
          )}
        </ModalBody>

        <ModalFooter>
          {(processedRecipe?.url || recipe.url) ? (
            <Link href={processedRecipe?.url || recipe.url} isExternal>
              <Button rightIcon={<ExternalLinkIcon />} colorScheme="teal" mr={3}>
                View Original Recipe
              </Button>
            </Link>
          ) : (
            <Button rightIcon={<ExternalLinkIcon />} colorScheme="teal" mr={3} isDisabled>
              No Recipe URL Available
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default RecipeDetailModal; 