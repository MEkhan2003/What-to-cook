import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Card,
  CardBody,
  Badge,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatGroup,
  Progress,
  Divider,
  IconButton,
  Flex,
  useToast,
  Alert,
  AlertIcon,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer
} from '@chakra-ui/react';
import { 
  ArrowBackIcon, 
  CalendarIcon, 
  DeleteIcon, 
  DownloadIcon, 
  EditIcon, 
  InfoIcon 
} from '@chakra-ui/icons';
import { FaFire, FaWeight, FaRunning } from 'react-icons/fa';

const DietPlanDetail = () => {
  const { id } = useParams();
  const [dietPlan, setDietPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(0);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    try {
      // Load diet plans from localStorage
      const allPlans = JSON.parse(localStorage.getItem('diet-plans') || '[]');
      const plan = allPlans.find(p => p.id === id);
      
      if (plan) {
        setDietPlan(plan);
      } else {
        toast({
          title: 'Diet plan not found',
          description: 'The requested diet plan could not be found.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        navigate('/diet-plan');
      }
    } catch (error) {
      console.error('Error loading diet plan:', error);
      toast({
        title: 'Error loading diet plan',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  const deletePlan = () => {
    try {
      // Load all plans
      const allPlans = JSON.parse(localStorage.getItem('diet-plans') || '[]');
      
      // Filter out the current plan
      const updatedPlans = allPlans.filter(p => p.id !== id);
      
      // Save back to localStorage
      localStorage.setItem('diet-plans', JSON.stringify(updatedPlans));
      
      toast({
        title: 'Diet plan deleted',
        description: 'Your diet plan has been successfully deleted.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      
      // Navigate back to the diet plans list
      navigate('/diet-plan');
    } catch (error) {
      console.error('Error deleting diet plan:', error);
      toast({
        title: 'Error deleting diet plan',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // Calculate nutrition facts for an individual day
  const calculateDayNutrition = (day) => {
    const meals = day.meals;
    
    const totalNutrition = meals.reduce(
      (acc, meal) => {
        return {
          calories: acc.calories + meal.calories,
          protein: acc.protein + meal.protein,
          carbs: acc.carbs + meal.carbs,
          fat: acc.fat + meal.fat,
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    
    return totalNutrition;
  };

  // Calculate the percentage of each macronutrient
  const calculateMacroPercentages = (nutrition) => {
    const { protein, carbs, fat } = nutrition;
    const totalCaloriesFromMacros = protein * 4 + carbs * 4 + fat * 9;
    
    return {
      protein: Math.round((protein * 4 / totalCaloriesFromMacros) * 100),
      carbs: Math.round((carbs * 4 / totalCaloriesFromMacros) * 100),
      fat: Math.round((fat * 9 / totalCaloriesFromMacros) * 100),
    };
  };

  if (loading) {
    return (
      <Box padding={5} textAlign="center">
        <Heading>Loading...</Heading>
        <Progress size="lg" isIndeterminate colorScheme="teal" mt={10} />
      </Box>
    );
  }

  if (!dietPlan) {
    return (
      <Box padding={5}>
        <Alert status="error">
          <AlertIcon />
          Diet plan not found. Please check the URL or return to your diet plans.
        </Alert>
        <Button
          leftIcon={<ArrowBackIcon />}
          mt={4}
          onClick={() => navigate('/diet-plan')}
        >
          Back to Diet Plans
        </Button>
      </Box>
    );
  }

  const currentDay = dietPlan.weeklyPlan[activeDay];
  const dayNutrition = calculateDayNutrition(currentDay);
  const macroPercentages = calculateMacroPercentages(dayNutrition);

  return (
    <Box>
      <Flex justifyContent="space-between" alignItems="center" mb={6}>
        <HStack>
          <IconButton
            icon={<ArrowBackIcon />}
            aria-label="Back to diet plans"
            onClick={() => navigate('/diet-plan')}
            variant="ghost"
          />
          <Heading>{dietPlan.name}</Heading>
        </HStack>
        <HStack>
          <IconButton
            icon={<EditIcon />}
            aria-label="Edit diet plan"
            variant="outline"
            colorScheme="blue"
          />
          <IconButton
            icon={<DeleteIcon />}
            aria-label="Delete diet plan"
            variant="outline"
            colorScheme="red"
            onClick={deletePlan}
          />
        </HStack>
      </Flex>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} mb={8}>
        <Card>
          <CardBody>
            <Heading size="md" mb={4}>Personal Information</Heading>
            <SimpleGrid columns={2} spacing={4}>
              <Box>
                <Text fontWeight="bold">Age</Text>
                <Text>{dietPlan.age} years</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Weight</Text>
                <Text>{dietPlan.weight} kg</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Height</Text>
                <Text>{dietPlan.height} cm</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Gender</Text>
                <Text>{dietPlan.gender === 'male' ? 'Male' : 'Female'}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Activity Level</Text>
                <Text>{dietPlan.activityLevel}</Text>
              </Box>
              <Box>
                <Text fontWeight="bold">Goal</Text>
                <Badge colorScheme={
                  dietPlan.goal.includes('Lose') ? 'red' : 
                  dietPlan.goal.includes('Gain') ? 'green' : 'blue'
                }>
                  {dietPlan.goal}
                </Badge>
              </Box>
            </SimpleGrid>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Heading size="md" mb={4}>Diet Summary</Heading>
            <StatGroup>
              <Stat>
                <StatLabel>Daily Calories</StatLabel>
                <StatNumber>{dietPlan.dailyCalories}</StatNumber>
                <HStack mt={2}>
                  <FaFire color="orange" />
                  <Text fontSize="sm">kcal/day</Text>
                </HStack>
              </Stat>
              <Stat>
                <StatLabel>Duration</StatLabel>
                <StatNumber>7</StatNumber>
                <HStack mt={2}>
                  <CalendarIcon color="blue.500" />
                  <Text fontSize="sm">days</Text>
                </HStack>
              </Stat>
            </StatGroup>
            
            {dietPlan.dietaryPreferences && dietPlan.dietaryPreferences.length > 0 && (
              <Box mt={4}>
                <Text fontWeight="bold" mb={2}>Dietary Preferences:</Text>
                <HStack>
                  {dietPlan.dietaryPreferences.map(pref => (
                    <Badge key={pref} colorScheme="purple">
                      {pref}
                    </Badge>
                  ))}
                </HStack>
              </Box>
            )}
          </CardBody>
        </Card>
      </SimpleGrid>

      <Box mb={8}>
        <Heading size="md" mb={4}>Weekly Meal Plan</Heading>
        <Tabs variant="enclosed" colorScheme="teal" index={activeDay} onChange={setActiveDay}>
          <TabList overflowX="auto" sx={{ '::-webkit-scrollbar': { display: 'none' } }}>
            {dietPlan.weeklyPlan.map((day, index) => (
              <Tab key={index}>{day.day}</Tab>
            ))}
          </TabList>
          
          <TabPanels>
            {dietPlan.weeklyPlan.map((day, index) => (
              <TabPanel key={index}>
                <Card mb={4}>
                  <CardBody>
                    <Heading size="sm" mb={3}>Daily Nutrition Overview</Heading>
                    <StatGroup mb={4}>
                      <Stat>
                        <StatLabel>Calories</StatLabel>
                        <StatNumber>{day.totalCalories}</StatNumber>
                        <Text fontSize="sm" color={day.totalCalories > dietPlan.dailyCalories ? "red.500" : "green.500"}>
                          {day.totalCalories > dietPlan.dailyCalories 
                            ? `+${day.totalCalories - dietPlan.dailyCalories}` 
                            : day.totalCalories < dietPlan.dailyCalories 
                              ? `-${dietPlan.dailyCalories - day.totalCalories}`
                              : "On target"}
                        </Text>
                      </Stat>
                      <Stat>
                        <StatLabel>Protein</StatLabel>
                        <StatNumber>{dayNutrition.protein}g</StatNumber>
                        <Text fontSize="sm">{macroPercentages.protein}% of calories</Text>
                      </Stat>
                      <Stat>
                        <StatLabel>Carbs</StatLabel>
                        <StatNumber>{dayNutrition.carbs}g</StatNumber>
                        <Text fontSize="sm">{macroPercentages.carbs}% of calories</Text>
                      </Stat>
                      <Stat>
                        <StatLabel>Fat</StatLabel>
                        <StatNumber>{dayNutrition.fat}g</StatNumber>
                        <Text fontSize="sm">{macroPercentages.fat}% of calories</Text>
                      </Stat>
                    </StatGroup>
                    
                    <Box mb={4}>
                      <Text fontWeight="bold" mb={2}>Macronutrient Distribution</Text>
                      <HStack spacing={0} mb={1}>
                        <Box flex={`0 0 ${macroPercentages.protein}%`} bg="blue.400" height="20px" borderLeftRadius="md" />
                        <Box flex={`0 0 ${macroPercentages.carbs}%`} bg="green.400" height="20px" />
                        <Box flex={`0 0 ${macroPercentages.fat}%`} bg="yellow.400" height="20px" borderRightRadius="md" />
                      </HStack>
                      <HStack justify="space-between">
                        <Text fontSize="xs">Protein {macroPercentages.protein}%</Text>
                        <Text fontSize="xs">Carbs {macroPercentages.carbs}%</Text>
                        <Text fontSize="xs">Fat {macroPercentages.fat}%</Text>
                      </HStack>
                    </Box>
                  </CardBody>
                </Card>
                
                <TableContainer>
                  <Table variant="simple">
                    <Thead>
                      <Tr>
                        <Th>Meal</Th>
                        <Th>Food</Th>
                        <Th isNumeric>Calories</Th>
                        <Th isNumeric>Protein</Th>
                        <Th isNumeric>Carbs</Th>
                        <Th isNumeric>Fat</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {day.meals.map((meal, index) => (
                        <Tr key={index}>
                          <Td fontWeight="bold">{meal.type}</Td>
                          <Td>{meal.name}</Td>
                          <Td isNumeric>{meal.calories} kcal</Td>
                          <Td isNumeric>{meal.protein}g</Td>
                          <Td isNumeric>{meal.carbs}g</Td>
                          <Td isNumeric>{meal.fat}g</Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </TableContainer>
              </TabPanel>
            ))}
          </TabPanels>
        </Tabs>
      </Box>

      <Box mb={8}>
        <Heading size="md" mb={4}>Tips & Recommendations</Heading>
        <Card>
          <CardBody>
            <VStack align="start" spacing={3}>
              <Text>
                <InfoIcon mr={2} color="blue.500" />
                Aim to drink at least 8 glasses of water daily for optimal hydration.
              </Text>
              <Divider />
              <Text>
                <InfoIcon mr={2} color="blue.500" />
                Try to eat your meals at consistent times each day to regulate your metabolism.
              </Text>
              <Divider />
              <Text>
                <InfoIcon mr={2} color="blue.500" />
                Include physical activity for at least 30 minutes daily alongside this diet plan.
              </Text>
              <Divider />
              <Text>
                <InfoIcon mr={2} color="blue.500" />
                Feel free to adjust portion sizes slightly based on your hunger levels, but try to maintain the overall calorie goals.
              </Text>
              <Divider />
              <Text>
                <InfoIcon mr={2} color="blue.500" />
                For best results, follow this plan for at least 2-3 weeks before making any significant changes.
              </Text>
            </VStack>
          </CardBody>
        </Card>
      </Box>
      
      <Flex justify="center" mb={10}>
        <Button leftIcon={<ArrowBackIcon />} mr={4} onClick={() => navigate('/diet-plan')}>
          Back to Diet Plans
        </Button>
        <Button leftIcon={<DownloadIcon />} colorScheme="teal">
          Download Plan
        </Button>
      </Flex>
    </Box>
  );
};

export default DietPlanDetail; 