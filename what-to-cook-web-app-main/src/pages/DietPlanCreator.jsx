import { useState } from 'react';
import {
  Box,
  Button,
  Heading,
  Text,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormHelperText,
  Input,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Select,
  Radio,
  RadioGroup,
  Stack,
  Flex,
  Divider,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  useToast,
  Checkbox,
  CheckboxGroup,
  Grid
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

// Sample food database with calorie information
const FOOD_DATABASE = {
  breakfast: [
    { name: 'Oatmeal with Fruit', calories: 350, protein: 10, carbs: 60, fat: 7 },
    { name: 'Greek Yogurt with Berries', calories: 280, protein: 20, carbs: 30, fat: 10 },
    { name: 'Scrambled Eggs with Vegetables', calories: 320, protein: 18, carbs: 8, fat: 22 },
    { name: 'Whole Grain Toast with Avocado', calories: 300, protein: 8, carbs: 35, fat: 15 },
    { name: 'Fruit Smoothie with Protein Powder', calories: 380, protein: 25, carbs: 45, fat: 9 },
    { name: 'Chia Seed Pudding', calories: 250, protein: 9, carbs: 32, fat: 12 },
  ],
  lunch: [
    { name: 'Grilled Chicken Salad', calories: 420, protein: 35, carbs: 20, fat: 18 },
    { name: 'Quinoa Bowl with Vegetables', calories: 450, protein: 15, carbs: 65, fat: 12 },
    { name: 'Turkey and Avocado Wrap', calories: 520, protein: 30, carbs: 40, fat: 28 },
    { name: 'Lentil Soup with Whole Grain Bread', calories: 380, protein: 18, carbs: 60, fat: 6 },
    { name: 'Mediterranean Falafel Bowl', calories: 480, protein: 16, carbs: 62, fat: 18 },
    { name: 'Tuna Salad with Crackers', calories: 400, protein: 30, carbs: 30, fat: 18 },
  ],
  dinner: [
    { name: 'Baked Salmon with Roasted Vegetables', calories: 510, protein: 40, carbs: 24, fat: 25 },
    { name: 'Stir-Fried Tofu with Brown Rice', calories: 450, protein: 20, carbs: 65, fat: 12 },
    { name: 'Lean Beef Stew with Potatoes', calories: 520, protein: 35, carbs: 45, fat: 20 },
    { name: 'Grilled Chicken with Sweet Potato', calories: 480, protein: 38, carbs: 50, fat: 12 },
    { name: 'Vegetable Curry with Chickpeas', calories: 420, protein: 15, carbs: 60, fat: 14 },
    { name: 'Turkey Meatballs with Zucchini Noodles', calories: 390, protein: 32, carbs: 18, fat: 22 },
  ],
  snacks: [
    { name: 'Apple with Peanut Butter', calories: 200, protein: 7, carbs: 25, fat: 8 },
    { name: 'Handful of Mixed Nuts', calories: 180, protein: 6, carbs: 8, fat: 16 },
    { name: 'Protein Bar', calories: 220, protein: 20, carbs: 25, fat: 5 },
    { name: 'Greek Yogurt', calories: 150, protein: 15, carbs: 10, fat: 5 },
    { name: 'Carrot Sticks with Hummus', calories: 120, protein: 4, carbs: 15, fat: 5 },
    { name: 'Banana', calories: 110, protein: 1, carbs: 28, fat: 0 },
  ]
};

// Activity levels with their calorie multipliers
const ACTIVITY_LEVELS = {
  'sedentary': { label: 'Sedentary (little or no exercise)', multiplier: 1.2 },
  'light': { label: 'Lightly active (light exercise 1-3 days/week)', multiplier: 1.375 },
  'moderate': { label: 'Moderately active (moderate exercise 3-5 days/week)', multiplier: 1.55 },
  'active': { label: 'Very active (hard exercise 6-7 days/week)', multiplier: 1.725 },
  'very-active': { label: 'Extremely active (very hard exercise, physical job or training twice a day)', multiplier: 1.9 }
};

// Diet goals with their calorie adjustments
const DIET_GOALS = {
  'maintain': { label: 'Maintain weight', adjustment: 1.0 },
  'lose': { label: 'Lose weight', adjustment: 0.8 },
  'gain': { label: 'Gain weight/muscle', adjustment: 1.15 }
};

const DietPlanCreator = () => {
  const [step, setStep] = useState(1);
  const [formValues, setFormValues] = useState({
    name: '',
    age: 30,
    weight: 70,
    height: 170,
    gender: 'male',
    activityLevel: 'moderate',
    goal: 'maintain',
    dietary: {
      vegetarian: false,
      vegan: false,
      glutenFree: false,
      dairyFree: false,
    },
    preferences: {
      likesProtein: true,
      likesCarbs: true,
      likesFruits: true,
      likesVegetables: true,
    },
  });
  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  // Handle form field changes
  const handleChange = (field, value) => {
    setFormValues(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle dietary and preference changes
  const handleCheckboxChange = (category, field, value) => {
    setFormValues(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  // Function to calculate Basal Metabolic Rate (BMR) using Mifflin-St Jeor Equation
  const calculateBMR = () => {
    const { weight, height, age, gender } = formValues;
    
    if (gender === 'male') {
      return 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      return 10 * weight + 6.25 * height - 5 * age - 161;
    }
  };

  // Calculate daily calorie needs
  const calculateDailyCalories = () => {
    const bmr = calculateBMR();
    const activityMultiplier = ACTIVITY_LEVELS[formValues.activityLevel].multiplier;
    const goalAdjustment = DIET_GOALS[formValues.goal].adjustment;
    
    return Math.round(bmr * activityMultiplier * goalAdjustment);
  };

  // Select meals for a day based on calorie needs and preferences
  const selectMealsForDay = (dailyCalories) => {
    // Distribute calories: Breakfast 30%, Lunch 30%, Dinner 30%, Snacks 10%
    const breakfastCalories = Math.round(dailyCalories * 0.3);
    const lunchCalories = Math.round(dailyCalories * 0.3);
    const dinnerCalories = Math.round(dailyCalories * 0.3);
    const snackCalories = Math.round(dailyCalories * 0.1);
    
    // Helper function to select a meal closest to target calories
    const selectMeal = (mealType, targetCalories) => {
      // Sort by how close they are to the target calories
      const sortedMeals = [...FOOD_DATABASE[mealType]].sort((a, b) => {
        return Math.abs(a.calories - targetCalories) - Math.abs(b.calories - targetCalories);
      });
      
      // Get a random meal from the top 3 closest matches
      const index = Math.floor(Math.random() * Math.min(3, sortedMeals.length));
      return sortedMeals[index];
    };
    
    return {
      breakfast: selectMeal('breakfast', breakfastCalories),
      lunch: selectMeal('lunch', lunchCalories),
      dinner: selectMeal('dinner', dinnerCalories),
      snack: selectMeal('snacks', snackCalories),
    };
  };

  // Generate a weekly diet plan
  const generateWeeklyPlan = (dailyCalories) => {
    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    return weekdays.map(day => {
      const dayMeals = selectMealsForDay(dailyCalories);
      return {
        day,
        meals: [
          { type: 'Breakfast', ...dayMeals.breakfast },
          { type: 'Lunch', ...dayMeals.lunch },
          { type: 'Dinner', ...dayMeals.dinner },
          { type: 'Snack', ...dayMeals.snack },
        ],
        totalCalories: dayMeals.breakfast.calories + dayMeals.lunch.calories + 
                      dayMeals.dinner.calories + dayMeals.snack.calories
      };
    });
  };

  // Handle form submission
  const handleSubmit = () => {
    setLoading(true);
    
    try {
      // Calculate daily calorie needs
      const dailyCalories = calculateDailyCalories();
      
      // Generate weekly plan
      const weeklyPlan = generateWeeklyPlan(dailyCalories);
      
      // Create the complete diet plan
      const newPlan = {
        id: uuidv4(),
        name: formValues.name || `Diet Plan - ${new Date().toLocaleDateString()}`,
        age: formValues.age,
        weight: formValues.weight,
        height: formValues.height,
        gender: formValues.gender,
        activityLevel: ACTIVITY_LEVELS[formValues.activityLevel].label,
        goal: DIET_GOALS[formValues.goal].label,
        dietaryPreferences: Object.entries(formValues.dietary)
          .filter(([_, value]) => value)
          .map(([key]) => key),
        dailyCalories,
        weeklyPlan,
        createdAt: new Date().toISOString(),
      };
      
      // Save to localStorage
      const existingPlans = JSON.parse(localStorage.getItem('diet-plans') || '[]');
      localStorage.setItem('diet-plans', JSON.stringify([...existingPlans, newPlan]));
      
      // Set the generated plan and move to next step
      setGeneratedPlan(newPlan);
      setStep(3);
      
      toast({
        title: 'Diet plan created!',
        description: 'Your personalized diet plan has been created.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error('Error generating diet plan:', error);
      toast({
        title: 'Error generating diet plan',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  // Navigate to the newly created plan
  const viewPlan = () => {
    navigate(`/diet-plan/${generatedPlan.id}`);
  };

  return (
    <Box>
      <Heading size="xl" mb={6}>Create Your Diet Plan</Heading>

      {step === 1 && (
        <VStack spacing={6} align="stretch">
          <Text fontSize="lg">
            Let's create a personalized diet plan based on your specific needs.
            Please provide your details below:
          </Text>

          <FormControl isRequired>
            <FormLabel>Plan Name</FormLabel>
            <Input 
              placeholder="My Diet Plan" 
              value={formValues.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
          </FormControl>

          <HStack spacing={6}>
            <FormControl isRequired>
              <FormLabel>Age</FormLabel>
              <NumberInput 
                min={1} 
                max={120} 
                value={formValues.age}
                onChange={(value) => handleChange('age', parseInt(value))}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
              <FormHelperText>Years</FormHelperText>
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Weight</FormLabel>
              <NumberInput 
                min={20} 
                max={200} 
                value={formValues.weight}
                onChange={(value) => handleChange('weight', parseInt(value))}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
              <FormHelperText>Kilograms (kg)</FormHelperText>
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Height</FormLabel>
              <NumberInput 
                min={100} 
                max={250} 
                value={formValues.height}
                onChange={(value) => handleChange('height', parseInt(value))}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
              <FormHelperText>Centimeters (cm)</FormHelperText>
            </FormControl>
          </HStack>

          <FormControl isRequired>
            <FormLabel>Gender</FormLabel>
            <RadioGroup value={formValues.gender} onChange={(value) => handleChange('gender', value)}>
              <Stack direction="row">
                <Radio value="male">Male</Radio>
                <Radio value="female">Female</Radio>
              </Stack>
            </RadioGroup>
            <FormHelperText>For calorie calculation purposes</FormHelperText>
          </FormControl>

          <Divider my={2} />

          <FormControl isRequired>
            <FormLabel>Activity Level</FormLabel>
            <Select 
              value={formValues.activityLevel}
              onChange={(e) => handleChange('activityLevel', e.target.value)}
            >
              {Object.entries(ACTIVITY_LEVELS).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </Select>
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Diet Goal</FormLabel>
            <Select 
              value={formValues.goal}
              onChange={(e) => handleChange('goal', e.target.value)}
            >
              {Object.entries(DIET_GOALS).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </Select>
          </FormControl>

          <Button 
            mt={4} 
            colorScheme="teal" 
            size="lg" 
            width="full"
            onClick={() => setStep(2)}
          >
            Next: Dietary Preferences
          </Button>
        </VStack>
      )}

      {step === 2 && (
        <VStack spacing={6} align="stretch">
          <Flex justify="space-between" align="center">
            <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
            <Heading size="md">Dietary Preferences</Heading>
            <Box width="70px"></Box> {/* For alignment */}
          </Flex>

          <Accordion defaultIndex={[0]} allowMultiple>
            <AccordionItem>
              <h2>
                <AccordionButton>
                  <Box flex="1" textAlign="left" fontWeight="bold">
                    Dietary Restrictions
                  </Box>
                  <AccordionIcon />
                </AccordionButton>
              </h2>
              <AccordionPanel pb={4}>
                <VStack align="start" spacing={3}>
                  <Checkbox 
                    isChecked={formValues.dietary.vegetarian}
                    onChange={(e) => handleCheckboxChange('dietary', 'vegetarian', e.target.checked)}
                  >
                    Vegetarian
                  </Checkbox>
                  <Checkbox 
                    isChecked={formValues.dietary.vegan}
                    onChange={(e) => handleCheckboxChange('dietary', 'vegan', e.target.checked)}
                  >
                    Vegan
                  </Checkbox>
                  <Checkbox 
                    isChecked={formValues.dietary.glutenFree}
                    onChange={(e) => handleCheckboxChange('dietary', 'glutenFree', e.target.checked)}
                  >
                    Gluten-Free
                  </Checkbox>
                  <Checkbox 
                    isChecked={formValues.dietary.dairyFree}
                    onChange={(e) => handleCheckboxChange('dietary', 'dairyFree', e.target.checked)}
                  >
                    Dairy-Free
                  </Checkbox>
                </VStack>
              </AccordionPanel>
            </AccordionItem>

            <AccordionItem>
              <h2>
                <AccordionButton>
                  <Box flex="1" textAlign="left" fontWeight="bold">
                    Food Preferences
                  </Box>
                  <AccordionIcon />
                </AccordionButton>
              </h2>
              <AccordionPanel pb={4}>
                <VStack align="start" spacing={3}>
                  <Checkbox 
                    isChecked={formValues.preferences.likesProtein}
                    onChange={(e) => handleCheckboxChange('preferences', 'likesProtein', e.target.checked)}
                  >
                    Include high-protein foods
                  </Checkbox>
                  <Checkbox 
                    isChecked={formValues.preferences.likesCarbs}
                    onChange={(e) => handleCheckboxChange('preferences', 'likesCarbs', e.target.checked)}
                  >
                    Include carbohydrate-rich foods
                  </Checkbox>
                  <Checkbox 
                    isChecked={formValues.preferences.likesFruits}
                    onChange={(e) => handleCheckboxChange('preferences', 'likesFruits', e.target.checked)}
                  >
                    Include fruits
                  </Checkbox>
                  <Checkbox 
                    isChecked={formValues.preferences.likesVegetables}
                    onChange={(e) => handleCheckboxChange('preferences', 'likesVegetables', e.target.checked)}
                  >
                    Include vegetables
                  </Checkbox>
                </VStack>
              </AccordionPanel>
            </AccordionItem>
          </Accordion>

          <Alert status="info" mt={4}>
            <AlertIcon />
            <Box>
              <AlertTitle>Based on your information:</AlertTitle>
              <AlertDescription>
                <Text>Your daily calorie needs: <strong>{calculateDailyCalories()} calories</strong></Text>
                <Text>Activity level: <strong>{ACTIVITY_LEVELS[formValues.activityLevel].label}</strong></Text>
                <Text>Goal: <strong>{DIET_GOALS[formValues.goal].label}</strong></Text>
              </AlertDescription>
            </Box>
          </Alert>

          <Button 
            mt={4} 
            colorScheme="teal" 
            size="lg" 
            width="full"
            onClick={handleSubmit}
            isLoading={loading}
            loadingText="Generating Plan"
          >
            Generate My Diet Plan
          </Button>
        </VStack>
      )}

      {step === 3 && generatedPlan && (
        <VStack spacing={6} align="stretch">
          <Alert status="success" variant="subtle" flexDirection="column" alignItems="center" justifyContent="center" textAlign="center" height="200px">
            <AlertIcon boxSize="40px" mr={0} />
            <AlertTitle mt={4} mb={1} fontSize="lg">
              Your Diet Plan is Ready!
            </AlertTitle>
            <AlertDescription maxWidth="sm">
              We've created a personalized 7-day diet plan based on your needs.
            </AlertDescription>
            <Button mt={4} colorScheme="teal" onClick={viewPlan}>
              View My Diet Plan
            </Button>
          </Alert>
          
          <Box>
            <Heading size="md" mb={3}>Plan Summary</Heading>
            <Grid templateColumns="repeat(2, 1fr)" gap={4}>
              <Box>
                <Text fontWeight="bold">Age:</Text>
                <Text>{generatedPlan.age} years</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Weight:</Text>
                <Text>{generatedPlan.weight} kg</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Activity Level:</Text>
                <Text>{generatedPlan.activityLevel}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Goal:</Text>
                <Text>{generatedPlan.goal}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Daily Calories:</Text>
                <Text>{generatedPlan.dailyCalories} kcal</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Diet Duration:</Text>
                <Text>7 days</Text>
              </Box>
            </Grid>
          </Box>
          
          <VStack spacing={2} align="center">
            <Text>What would you like to do next?</Text>
            <HStack spacing={4}>
              <Button colorScheme="blue" onClick={viewPlan}>
                View Full Diet Plan
              </Button>
              <Button variant="outline" onClick={() => navigate('/diet-plan')}>
                Back to My Diet Plans
              </Button>
            </HStack>
          </VStack>
        </VStack>
      )}
    </Box>
  );
};

export default DietPlanCreator; 