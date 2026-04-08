import {
  Box,
  Progress,
  VStack,
  Text,
  Grid,
  Checkbox,
  Heading,
  Button,
  useToast,
  HStack,
} from '@chakra-ui/react';
import { useState } from 'react';
import { useDietProgress } from '../context/DietProgressContext';

const DietPlanProgress = ({ plan }) => {
  const toast = useToast();
  const { getPlanProgress, completeDayMeal, calculatePlanCompletion } = useDietProgress();
  const [selectedDay, setSelectedDay] = useState(1);
  
  console.log('DietPlanProgress - Plan:', plan);
  
  const progress = getPlanProgress(plan.id) || { completedMeals: {} };
  const completion = calculatePlanCompletion(plan.id);

  console.log('DietPlanProgress - Current Progress:', progress);

  const days = Array.from({ length: 7 }, (_, i) => i + 1);
  const meals = ['breakfast', 'lunch', 'dinner', 'snacks'];

  const handleMealComplete = (day, meal) => {
    try {
      completeDayMeal(plan.id, day, meal);
      toast({
        title: 'Progress Updated',
        description: `Marked ${meal} for day ${day} as complete`,
        status: 'success',
        duration: 2000,
      });
      
      // Force a re-render by updating the selected day
      setSelectedDay(selectedDay);
    } catch (error) {
      console.error('Error updating meal progress:', error);
      toast({
        title: 'Error',
        description: 'Failed to update progress. Please try again.',
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <Box p={4} borderWidth="1px" borderRadius="lg">
      <VStack spacing={6} align="stretch">
        <Box>
          <Heading size="md" mb={2}>Overall Progress</Heading>
          <Progress value={completion} colorScheme="green" size="lg" borderRadius="md" />
          <Text mt={2} textAlign="center" fontSize="lg" fontWeight="bold">
            {completion}% Complete
          </Text>
        </Box>

        <Box>
          <Heading size="md" mb={4}>Daily Progress</Heading>
          <HStack spacing={2} mb={4} overflowX="auto" p={2}>
            {days.map(day => (
              <Button
                key={day}
                size="sm"
                colorScheme={selectedDay === day ? 'blue' : 'gray'}
                onClick={() => setSelectedDay(day)}
              >
                Day {day}
              </Button>
            ))}
          </HStack>

          <Grid templateColumns="1fr" gap={4}>
            {meals.map(meal => (
              <Box key={meal} p={3} borderWidth="1px" borderRadius="md">
                <Checkbox
                  isChecked={progress.completedMeals[`day${selectedDay}-${meal}`] || false}
                  onChange={() => handleMealComplete(selectedDay, meal)}
                  size="lg"
                >
                  <Text textTransform="capitalize" ml={2}>
                    {meal}
                  </Text>
                </Checkbox>
              </Box>
            ))}
          </Grid>
        </Box>

        {plan.type === 'disease' && (
          <Box mt={4}>
            <Heading size="sm" mb={2}>Recommendations</Heading>
            <Text color="gray.600">
              Follow these guidelines strictly for best results.
              Track your progress daily and consult with your healthcare provider regularly.
            </Text>
          </Box>
        )}
      </VStack>
    </Box>
  );
};

export default DietPlanProgress;