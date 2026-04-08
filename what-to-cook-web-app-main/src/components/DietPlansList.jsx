import {
  SimpleGrid,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Heading,
  Badge,
  Flex,
  Button,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Box,
  HStack,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription
} from "@chakra-ui/react";
import { FaCheck } from "react-icons/fa";

const DietPlansList = ({ plans, onViewPlan, onDeletePlan, getTotalCalories, getPlanProgress }) => {
  if (plans.length === 0) {
    return (
      <Alert
        status="info"
        variant="subtle"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        textAlign="center"
        height="200px"
        mt={4}
      >
        <AlertIcon boxSize="40px" mr={0} />
        <AlertTitle mt={4} mb={1} fontSize="lg">
          No saved plans!
        </AlertTitle>
        <AlertDescription>
          Create a new plan by clicking the button above.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
      {plans.map((plan) => (
        <Card key={plan.id || `plan-${plan.name}-${Date.now()}`} variant="outline">
          <CardHeader>
            <Flex justify="space-between" align="center">
              <Heading size="md">{plan.name}</Heading>
              <Badge colorScheme={plan.type === "disease" ? "purple" : "green"}>
                {plan.type}
              </Badge>
            </Flex>
          </CardHeader>
          <CardBody>
            <Stat mb={4}>
              <StatLabel>Daily Calories</StatLabel>
              <StatNumber>{getTotalCalories(plan)} kcal</StatNumber>
              <StatHelpText>
                {plan.type === "disease" ? `Disease: ${plan.disease}` : "Normal Plan"}
              </StatHelpText>
            </Stat>
            <Stat>
              <Flex justify="space-between" align="center" mb={2}>
                <StatLabel fontSize="sm">Progress</StatLabel>
                <StatNumber fontSize="sm">{getPlanProgress(plan)}%</StatNumber>
              </Flex>
              <Box
                w="100%"
                h="8px"
                bg="gray.100"
                borderRadius="full"
                overflow="hidden"
              >
                <Box
                  w={`${getPlanProgress(plan)}%`}
                  h="100%"
                  bg={getPlanProgress(plan) === 100 ? "green.400" : "blue.400"}
                  borderRadius="full"
                />
              </Box>
              {getPlanProgress(plan) === 100 && (
                <StatHelpText color="green.500" display="flex" alignItems="center">
                  <FaCheck size={12} />
                  <Box ml={1} fontSize="sm" fontWeight="medium">
                    Completed
                  </Box>
                </StatHelpText>
              )}
            </Stat>
          </CardBody>
          <CardFooter>
            <HStack spacing={4} width="100%">
              <Button
                colorScheme="blue"
                size="sm"
                flex="1"
                onClick={() => onViewPlan(plan)}
              >
                View Plan
              </Button>
              <Button
                colorScheme="red"
                size="sm"
                flex="1"
                onClick={() => onDeletePlan(plan.id)}
              >
                Delete
              </Button>
            </HStack>
          </CardFooter>
        </Card>
      ))}
    </SimpleGrid>
  );
};

export default DietPlansList;