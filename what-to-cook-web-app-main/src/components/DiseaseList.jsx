import {
  Box,
  SimpleGrid,
  Heading,
  Text,
  VStack,
  useColorModeValue,
  Button,
  Badge,
  useToast,
} from '@chakra-ui/react';
import { useDietPlan } from '../context/DietPlanContext';
import { diseaseDiets } from '../utils/dietPlans';

const DiseaseList = () => {
  const { setSelectedDisease } = useDietPlan();
  const cardBg = useColorModeValue('white', 'gray.700');
  const toast = useToast();
  
  const handleBack = () => {
    window.location.href = '/diet-plan';
  };

  const handleSelectPlan = (disease) => {
    console.log('Selecting disease plan:', disease);
    setSelectedDisease(disease);
    toast({
      title: 'Plan Selected',
      description: `Selected ${disease} diet plan`,
      status: 'success',
      duration: 2000,
    });
  };

  return (
    <Box p={8} maxW="1200px" mx="auto">
      <VStack spacing={8} align="stretch">
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Heading size="xl">Disease-Specific Diet Plans</Heading>
          <Button onClick={handleBack} colorScheme="gray">
            Back to Selection
          </Button>
        </Box>

        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {Object.entries(diseaseDiets).map(([key, plan]) => (
            <Box
              key={key}
              p={6}
              bg={cardBg}
              borderRadius="lg"
              boxShadow="md"
              _hover={{
                transform: 'translateY(-5px)',
                boxShadow: 'lg',
                transition: 'all 0.2s ease-in-out',
              }}
            >
              <VStack spacing={4} align="start">
                <Badge colorScheme="blue" fontSize="0.8em" px={2} py={1}>
                  {plan.name}
                </Badge>
                <Text color="gray.500">{plan.description}</Text>
                <Box>
                  <Text fontWeight="bold" mb={2}>Sample Meals:</Text>
                  <VStack align="start" spacing={1}>
                    <Text fontSize="sm">🌅 {plan.meals.breakfast}</Text>
                    <Text fontSize="sm">🍽️ {plan.meals.lunch}</Text>
                    <Text fontSize="sm">🌙 {plan.meals.dinner}</Text>
                  </VStack>
                </Box>
                <Button
                  colorScheme="blue"
                  size="sm"
                  width="full"
                  mt={4}
                  onClick={() => handleSelectPlan(key)}
                >
                  Select Plan
                </Button>
              </VStack>
            </Box>
          ))}
        </SimpleGrid>
      </VStack>
    </Box>
  );
};

export default DiseaseList;