/**
 * Utility functions for working with ingredients and their quantities
 */

/**
 * Extracts quantity and unit from an ingredient line
 * @param {string} ingredientLine - The full ingredient line from a recipe
 * @returns {Object} An object with extracted quantity, unit, and ingredient name
 */
export const parseIngredientLine = (ingredientLine) => {
  // Basic pattern for matching common formats like "2 cups flour" or "1/2 tsp salt"
  const basicPattern = /^([\d½⅓⅔¼¾⅛⅜⅝⅞\/\.\s]+)\s+(?:([A-Za-z]+)\s+)?(.+)$/;
  const match = ingredientLine.match(basicPattern);
  
  if (match) {
    const [_, quantityStr, unit, name] = match;
    let quantity = parseQuantity(quantityStr);
    
    return {
      quantity,
      unit: unit || '',
      name: name.trim().toLowerCase()
    };
  }
  
  // If no match, return just the name
  return {
    quantity: null,
    unit: '',
    name: ingredientLine.trim().toLowerCase()
  };
};

/**
 * Parse quantity string into a number
 * @param {string} quantityStr - Quantity as a string (e.g., "1/2", "2.5", "½")
 * @returns {number|null} Parsed quantity as a number
 */
export const parseQuantity = (quantityStr) => {
  if (!quantityStr) return null;
  
  const trimmed = quantityStr.trim();
  
  // Handle fraction symbols
  const fractionSymbols = {
    '½': 0.5, '⅓': 1/3, '⅔': 2/3, '¼': 0.25, '¾': 0.75,
    '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875
  };
  
  if (fractionSymbols[trimmed]) {
    return fractionSymbols[trimmed];
  }
  
  // Handle mixed numbers like "1 1/2"
  if (trimmed.includes(' ')) {
    const parts = trimmed.split(' ');
    const whole = parseFloat(parts[0]);
    const fraction = parseFraction(parts[1]);
    return whole + fraction;
  }
  
  // Handle fractions like "1/2"
  if (trimmed.includes('/')) {
    return parseFraction(trimmed);
  }
  
  // Handle decimal numbers
  return parseFloat(trimmed);
};

/**
 * Parse a fraction string into its decimal equivalent
 * @param {string} fractionStr - Fraction as string (e.g., "1/2")
 * @returns {number} Decimal value
 */
export const parseFraction = (fractionStr) => {
  const [numerator, denominator] = fractionStr.split('/');
  return parseFloat(numerator) / parseFloat(denominator);
};

/**
 * Check if an ingredient quantity matches or exceeds a required amount
 * @param {Object} userIngredient - User ingredient with quantity and unit
 * @param {Object} recipeIngredient - Parsed recipe ingredient
 * @returns {boolean} True if user has sufficient quantity
 */
export const hasEnoughQuantity = (userIngredient, recipeIngredient) => {
  // If user doesn't have quantity info, always return false
  if (!userIngredient.quantity) return false;
  
  // If recipe doesn't have quantity info, assume user has enough
  if (!recipeIngredient.quantity) return true;
  
  // If units don't match, we can't compare directly
  if (userIngredient.unit !== recipeIngredient.unit) {
    // In the future, could add unit conversion logic here
    return true; // For now, assume it's enough if units don't match
  }
  
  // Direct comparison
  return userIngredient.quantity >= recipeIngredient.quantity;
};

/**
 * Find the best matching user ingredient for a recipe ingredient
 * @param {Array} userIngredients - List of user ingredients with quantities
 * @param {string} recipeIngredientLine - Recipe ingredient line to match
 * @returns {Object|null} Best matching user ingredient or null if none found
 */
export const findBestIngredientMatch = (userIngredients, recipeIngredientLine) => {
  const parsedRecipeIngredient = parseIngredientLine(recipeIngredientLine);
  
  // Find all matches by name
  const matches = userIngredients.filter(userIng => 
    recipeIngredientLine.toLowerCase().includes(userIng.name.toLowerCase())
  );
  
  if (matches.length === 0) return null;
  
  // If only one match, return it
  if (matches.length === 1) return matches[0];
  
  // If multiple matches, prefer ones with quantity info
  const matchesWithQuantity = matches.filter(m => m.quantity !== null);
  if (matchesWithQuantity.length > 0) {
    // Find one with enough quantity if possible
    const sufficientMatch = matchesWithQuantity.find(m => 
      hasEnoughQuantity(m, parsedRecipeIngredient)
    );
    
    if (sufficientMatch) return sufficientMatch;
    return matchesWithQuantity[0]; // Return first one with quantity
  }
  
  // Default to first match
  return matches[0];
};

/**
 * Format a quantity for display
 * @param {number} quantity - Quantity value
 * @returns {string} Formatted quantity string
 */
export const formatQuantity = (quantity) => {
  if (quantity === null || quantity === undefined) return '';
  
  return quantity.toString();
};

/**
 * Calculate percentage match between user ingredients and recipe ingredients
 * @param {Array} userIngredients - List of user ingredients
 * @param {Array} recipeIngredientLines - List of recipe ingredient lines
 * @returns {number} Percentage match (0-100)
 */
export const calculateIngredientMatchPercentage = (userIngredients, recipeIngredientLines) => {
  if (!recipeIngredientLines || recipeIngredientLines.length === 0) return 0;
  
  const matchCount = recipeIngredientLines.filter(line => 
    userIngredients.some(userIng => 
      line.toLowerCase().includes(userIng.name ? userIng.name.toLowerCase() : userIng.toLowerCase())
    )
  ).length;
  
  return Math.round((matchCount / recipeIngredientLines.length) * 100);
}; 