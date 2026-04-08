import {
  Box,
  Button,
  VStack,
  Heading,
  useColorModeValue,
  Text,
  useToast
} from '@chakra-ui/react';
import { useDietPlan } from '../context/DietPlanContext';

const PlannerSelector = () => {
  const { updatePlanType, planType } = useDietPlan();
  const cardBg = useColorModeValue('white', 'gray.700');
  const toast = useToast();

  const handlePlanSelection = (type) => {
    console.log('Selected plan type:', type);
    updatePlanType(type);
    toast({
      title: `Selected ${type} plan`,
      description: `Switching to ${type} plan view`,
      status: 'success',
      duration: 2000,
      isClosable: true,
    });
  };

  return (
    <Box p={8} maxW="800px" mx="auto">
      <VStack spacing={8} align="stretch">
        <Box textAlign="center" mb={8}>
          <Heading size="xl" mb={4}>
            Choose Your Diet Plan Type
          </Heading>
          <Text fontSize="lg" color="gray.500">
            Select the type of diet plan that suits your needs
          </Text>
        </Box>

        <Box
          display="flex"
          gap={6}
          flexDirection={{ base: 'column', md: 'row' }}
          justifyContent="center"
        >
          {/* Normal Diet Plan Option */}
          <Box
            p={6}
            bg={cardBg}
            borderRadius="lg"
            boxShadow="xl"
            flex={1}
          >
            <VStack spacing={4}>
              <Heading size="lg">Normal Diet Plan</Heading>
              <Text textAlign="center">
                Create your own customized diet plan with full control over meals
                and portions.
              </Text>
              <Button
                colorScheme="blue"
                size="lg"
                width="full"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlanSelection('normal');
                }}
                _hover={{
                  transform: 'scale(1.02)',
                  transition: 'transform 0.2s'
                }}
              >
                Create Custom Plan
              </Button>
            </VStack>
          </Box>

          {/* Disease-specific Diet Plan Option */}
          <Box
            p={6}
            bg={cardBg}
            borderRadius="lg"
            boxShadow="xl"
            flex={1}
          >
            <VStack spacing={4}>
              <Heading size="lg">Disease-Specific Plan</Heading>
              <Text textAlign="center">
                Choose from predefined diet plans tailored for specific health
                conditions.
              </Text>
              <Button
                colorScheme="green"
                size="lg"
                width="full"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlanSelection('disease');
                }}
                _hover={{
                  transform: 'scale(1.02)',
                  transition: 'transform 0.2s'
                }}
              >
                View Disease Plans
              </Button>
            </VStack>
          </Box>
        </Box>
      </VStack>
    </Box>
  );
};

export default PlannerSelector;