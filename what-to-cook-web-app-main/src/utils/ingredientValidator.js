// List of common food ingredients
const commonIngredients = [
  // Proteins
  'chicken', 'beef', 'pork', 'lamb', 'fish', 'salmon', 'tuna', 'shrimp', 'tofu', 'eggs', 'egg',
  // Dairy
  'milk', 'cheese', 'butter', 'yogurt', 'cream', 'cheddar', 'mozzarella', 'parmesan',
  // Vegetables
  'onion', 'garlic', 'tomato', 'carrot', 'potato', 'broccoli', 'spinach', 'lettuce', 'cucumber', 
  'bell pepper', 'mushroom', 'zucchini', 'eggplant', 'corn', 'peas', 'beans', 'cabbage', 'cauliflower',
  // Fruits
  'apple', 'banana', 'orange', 'lemon', 'lime', 'berry', 'strawberry', 'blueberry', 'raspberry',
  'grape', 'watermelon', 'pineapple', 'mango', 'avocado', 'peach', 'pear', 'plum', 'cherry',
  // Grains & Carbs
  'rice', 'pasta', 'noodle', 'bread', 'flour', 'oat', 'quinoa', 'barley', 'couscous', 'tortilla',
  // Herbs & Spices
  'salt', 'pepper', 'oregano', 'basil', 'thyme', 'rosemary', 'cilantro', 'parsley', 'mint',
  'cinnamon', 'nutmeg', 'cumin', 'paprika', 'chili', 'turmeric', 'ginger', 'cardamom',
  // Nuts & Seeds
  'almond', 'walnut', 'peanut', 'cashew', 'pistachio', 'sesame', 'chia', 'flax', 'sunflower',
  // Oils & Condiments
  'oil', 'olive oil', 'vinegar', 'soy sauce', 'mustard', 'ketchup', 'mayonnaise', 'honey', 'maple syrup',
  'sugar', 'sauce', 'broth',
  // Baking
  'baking powder', 'baking soda', 'yeast', 'vanilla', 'chocolate', 'cocoa',
];

// List of common non-food items that users might mistakenly enter
const nonFoodItems = [
  // Common household items
  'paper', 'towel', 'soap', 'detergent', 'shampoo', 'toothpaste', 'brush', 'sponge', 'tissue',
  // Tools
  'fork', 'knife', 'spoon', 'plate', 'bowl', 'cup', 'glass', 'pan', 'pot', 'whisk', 'spatula',
  // Furniture/appliances
  'chair', 'table', 'sofa', 'bed', 'desk', 'drawer', 'refrigerator', 'stove', 'oven', 'microwave',
  // Electronics
  'phone', 'computer', 'laptop', 'tablet', 'television', 'tv', 'remote', 'charger', 'cable',
  // Clothing
  'shirt', 'pants', 'dress', 'shoes', 'jacket', 'coat', 'hat', 'gloves', 'scarf', 'socks',
  // Abstract concepts
  'love', 'hate', 'happiness', 'sad', 'angry', 'emotion', 'concept', 'idea', 'theory',
  // Misc non-food
  'car', 'bike', 'book', 'pen', 'pencil', 'water', 'money', 'toy', 'game', 'ball',
];

// Common recipe names and terms that indicate a complete dish rather than an ingredient
const recipeTerms = [
  // Common dish names
  'lasagna', 'pizza', 'spaghetti', 'pasta', 'casserole', 'soup', 'stew', 'curry', 'salad',
  'sandwich', 'burger', 'taco', 'burrito', 'stir fry', 'roast', 'cake', 'pie', 'cookie',
  'bread', 'muffin', 'pancake', 'waffle', 'smoothie', 'shake', 'omelette', 'frittata',
  // Common recipe modifiers
  'baked', 'fried', 'grilled', 'roasted', 'steamed', 'sautéed', 'boiled', 'broiled',
  // Recipe indicators
  'recipe', 'meal', 'dish', 'dinner', 'lunch', 'breakfast', 'brunch', 'dessert', 'snack',
  'appetizer', 'entree', 'side dish', 'main course', 'beverage', 'drink',
  // Cuisine types
  'italian', 'mexican', 'chinese', 'indian', 'french', 'thai', 'japanese', 'greek', 'mediterranean',
  'spanish', 'american', 'korean', 'vietnamese',
  // Common specific dishes
  'spaghetti bolognese', 'chicken parmesan', 'beef stew', 'mac and cheese', 'chicken curry',
  'beef stroganoff', 'chili con carne', 'chicken alfredo', 'caprese salad', 'greek salad',
  'caesar salad', 'chicken noodle soup', 'tomato soup', 'potato salad', 'mashed potatoes',
  'french fries', 'cheesecake', 'chocolate cake', 'apple pie', 'banana bread',
  // Additional common recipes
  'biryani', 'paella', 'risotto', 'pad thai', 'ramen', 'fried rice', 'stir fry', 
  'carbonara', 'guacamole', 'hummus', 'falafel', 'enchilada', 'quesadilla', 
  'pho', 'sushi', 'samosa', 'butter chicken', 'tandoori', 'tikka masala',
  'spring roll', 'dumpling', 'pot pie', 'cobb salad', 'coleslaw',
  'pulled pork', 'chili', 'jambalaya', 'gumbo', 'kebab', 'shawarma',
  'roll', 'meat loaf', 'shepherd pie', 'cottage pie', 'fish and chips',
  'hot dog', 'hamburger', 'biscuit', 'gravy', 'cobbler', 'pudding',
  'mousse', 'tiramisu', 'creme brulee', 'bread pudding'
];

/**
 * Check if a term appears to be a recipe name or complete dish rather than an ingredient
 * @param {string} term - The term to check
 * @returns {boolean} True if the term appears to be a recipe
 */
const isRecipeName = (term) => {
  // Normalize term
  const normalizedTerm = term.toLowerCase().trim();
  
  // Check if it's in our recipe terms list
  if (recipeTerms.some(recipe => 
      normalizedTerm === recipe || 
      normalizedTerm.includes(recipe + ' recipe') ||
      normalizedTerm.includes('recipe for ' + recipe))) {
    return true;
  }
  
  // Check for multi-word terms with spaces (simple heuristic: ingredients are usually one word)
  const wordCount = normalizedTerm.split(/\s+/).filter(w => w.length > 1).length;
  
  // A combination of factors that suggest a recipe
  if (wordCount >= 3 && 
      (normalizedTerm.includes(' with ') || 
       normalizedTerm.includes(' and ') || 
       normalizedTerm.includes(' in '))) {
    return true;
  }
  
  // Phrases that suggest a dish
  const dishPhrases = [
    ' recipe', ' style', ' dish', ' sauce', ' soup', ' salad', 
    ' with ', ' and ', ' over ', ' stuffed ', ' in a ',
    ' topped with ', ' glazed with ', ' marinated in ',
    ' slow cooker ', ' instant pot ', ' bake ', ' fry ', ' grill ',
    ' how to make ', ' easy ', ' homemade ', ' quick ', ' best ',
    ' classic ', ' traditional ', ' authentic ', ' spicy ', ' sweet ',
    ' creamy ', ' crispy ', ' crunchy ', ' tender ', ' juicy '
  ];
  
  if (dishPhrases.some(phrase => normalizedTerm.includes(phrase))) {
    return true;
  }
  
  return false;
};

/**
 * Check if a term is likely a food ingredient
 * @param {string} term - The term to check
 * @returns {object} Result object with isFood flag and reason
 */
export const isValidFoodIngredient = (term) => {
  // Normalize the term - lowercase and trim
  const normalizedTerm = term.toLowerCase().trim();
  
  // Edge cases - empty string or too short
  if (normalizedTerm.length < 2) {
    return { 
      isFood: false, 
      reason: 'Term is too short to be a valid ingredient' 
    };
  }
  
  // Check if it appears to be a recipe rather than an ingredient
  if (isRecipeName(normalizedTerm)) {
    return {
      isFood: false,
      reason: `"${term}" appears to be a recipe or dish name, not an individual ingredient. Please enter single ingredients only.`
    };
  }
  
  // Check common food ingredients
  if (commonIngredients.some(food => 
      normalizedTerm === food || 
      normalizedTerm.includes(food) || 
      food.includes(normalizedTerm))) {
    return { isFood: true, reason: 'Recognized as a common food ingredient' };
  }
  
  // Check against known non-food items
  if (nonFoodItems.some(item => 
      normalizedTerm === item || 
      normalizedTerm.includes(item) ||
      item.includes(normalizedTerm))) {
    return { 
      isFood: false, 
      reason: `"${term}" appears to be a non-food item` 
    };
  }
  
  // Basic heuristic patterns that might indicate non-food
  // Check for digits - ingredients usually don't start with numbers
  if (/^\d+/.test(normalizedTerm)) {
    return { 
      isFood: false, 
      reason: "Food ingredients typically don't start with numbers"
    };
  }
  
  // By default, assume it might be food but flag as uncertain
  return { 
    isFood: true, 
    uncertain: true,
    reason: 'Not recognized in our database, but might be a food ingredient'
  };
};

/**
 * Get ingredient suggestions based on partial input
 * @param {string} partial - Partial ingredient name
 * @returns {string[]} Array of matching ingredient suggestions
 */
export const getIngredientSuggestions = (partial) => {
  if (!partial || partial.length < 2) return [];
  
  const normalizedPartial = partial.toLowerCase().trim();
  
  return commonIngredients
    .filter(ing => ing.includes(normalizedPartial))
    .sort((a, b) => {
      // Sort exact matches first, then by length (shorter first)
      if (a === normalizedPartial) return -1;
      if (b === normalizedPartial) return 1;
      if (a.startsWith(normalizedPartial) && !b.startsWith(normalizedPartial)) return -1;
      if (b.startsWith(normalizedPartial) && !a.startsWith(normalizedPartial)) return 1;
      return a.length - b.length;
    })
    .slice(0, 5); // Limit to 5 suggestions
}; 