import { 
  Box, 
  Flex, 
  useToast, 
  Button, 
  Heading, 
  SimpleGrid, 
  Badge, 
  Card, 
  CardBody, 
  CardFooter, 
  CardHeader, 
  Divider, 
  Stat, 
  StatLabel, 
  StatNumber, 
  StatHelpText, 
  Alert, 
  AlertIcon, 
  AlertTitle, 
  AlertDescription,
  HStack,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton
} from "@chakra-ui/react";
import DietPlannerSelector from "../components/DietPlannerSelector";
import DiseaseList from "../components/DiseaseList";
import DietPlanDisplay from "../components/DietPlanDisplay";
import NormalPlannerForm from "../components/NormalPlannerForm";
import { useDietPlan } from "../context/DietPlanContext";
import { useDietProgress } from "../context/DietProgressContext";
import { FaPlus, FaCheck } from "react-icons/fa";
import { Link as RouterLink } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";

// Component to render the appropriate content based on planType
const PlannerContent = () => {
  const { planType, selectedDisease } = useDietPlan();

  if (planType === "normal") {
    return <NormalPlannerForm />;
  }

  if (planType === "disease" && selectedDisease) {
    return <DietPlanDisplay />;
  }

  if (planType === "disease") {
    return <DiseaseList />;
  }

  return <DietPlannerSelector />;
};

const DietPlan = () => {
  const [loading, setLoading] = useState(true);
  const [dietPlans, setDietPlans] = useState([]);
  const [showSelector, setShowSelector] = useState(false);
  const { 
    planType, 
    updatePlanType, 
    selectedDisease, 
    setSelectedDisease,
    updateDietPlan
  } = useDietPlan();
  const { progress, updateProgress } = useDietProgress();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  // Function to refresh plans list
  const refreshPlans = useCallback((skipToast = false) => {
    try {
      // Load plans through the DietPlanContext
      const savedPlans = JSON.parse(localStorage.getItem("diet-plans") || "[]");
      console.log("Raw plans from localStorage:", savedPlans);
      
      // Filter out any invalid plans and sort by creation date
      const validPlans = savedPlans
        .filter(plan => plan && plan.id && plan.type)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
      console.log("Processed saved plans:", validPlans);
      setDietPlans(validPlans);
      
      if (!skipToast) {
        toast({
          title: "Diet plans refreshed",
          status: "success",
          duration: 2000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('Error refreshing plans:', error);
      toast({
        title: "Error refreshing diet plans",
        description: error.message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  }, [toast]);

  // Initial load and handle storage events
  useEffect(() => {
    const loadPlans = () => {
      setLoading(true);
      try {
        // Initialize localStorage if it doesn't exist
        if (!localStorage.getItem("diet-plans")) {
          localStorage.setItem("diet-plans", JSON.stringify([]));
        }
        
        const plansStr = localStorage.getItem("diet-plans");
        console.log("Raw plans from localStorage:", plansStr);
        
        let savedPlans = [];
        if (plansStr) {
          savedPlans = JSON.parse(plansStr);
          // Validate the parsed data
          if (!Array.isArray(savedPlans)) {
            console.warn("Saved plans is not an array, resetting");
            savedPlans = [];
            localStorage.setItem("diet-plans", JSON.stringify([]));
          }
        }
        
        // Filter out invalid plans and sort by creation date
        const validPlans = savedPlans
          .filter(plan => plan && plan.id && plan.type)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        console.log("Processed saved plans:", validPlans);
        setDietPlans(validPlans);
      } catch (error) {
        console.error('Error loading plans:', error);
        toast({
          title: "Error loading diet plans",
          description: "There was an error loading your saved plans. Please try again.",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        // Reset localStorage and state on error
        localStorage.setItem("diet-plans", JSON.stringify([]));
        setDietPlans([]);
      } finally {
        setLoading(false);
      }
    };

    // Initial load
    loadPlans();

    // Handle storage changes
    const handleStorageChange = (event) => {
      console.log("Storage event detected:", event);
      if (event?.key === 'diet-plans') {
        console.log("Diet plans storage changed, refreshing");
        loadPlans();
        setShowSelector(false);
      }
    };

    // Handle custom diet plan update event
    const handleDietPlanUpdate = (event) => {
      console.log("Diet plans update event received:", event.detail);
      if (event.detail?.plans) {
        setDietPlans(event.detail.plans);
        setShowSelector(false);
        setLoading(false);
      } else {
        loadPlans();
      }
    };

    // Set up event listeners
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('diet-plans-updated', handleDietPlanUpdate);
    
    // Clean up
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('diet-plans-updated', handleDietPlanUpdate);
    };
  }, [toast]);

  // Handle plan type changes
  useEffect(() => {
    if (!planType) {
      refreshPlans(true);
    }
  }, [planType]);

  // Helper function to get total calories for a plan
  const getTotalCalories = (plan) => {
    let total = 0;
    if (plan.weeklyPlan) {
      for (const day of plan.weeklyPlan) {
        for (const meal of day.meals) {
          total += meal.calories || 0;
        }
      }
      return Math.round(total / 7); // Daily average
    }
    return 0;
  };

  // Helper function to get progress for a plan
  const getPlanProgress = (plan) => {
    const planProgress = progress[plan.id];
    if (!planProgress) return 0;
    
    // For disease plans
    if (plan.type === "disease") {
      const completedDays = planProgress.daysCompleted || 0;
      const totalDays = plan.duration || 7; // Default to 7 if duration not specified
      return Math.round((completedDays / totalDays) * 100);
    }
    
    // For normal plans
    const completedMeals = planProgress.completedMeals || 0;
    const totalMeals = plan.weeklyPlan ? plan.weeklyPlan.length * 3 : 21; // 3 meals per day, default 7 days
    return Math.round((completedMeals / totalMeals) * 100);
  };

  // Helper function to delete a plan
  const deletePlan = (id) => {
    const updatedPlans = dietPlans.filter(plan => plan.id !== id);
    setDietPlans(updatedPlans);
    localStorage.setItem("diet-plans", JSON.stringify(updatedPlans));
    toast({
      title: "Diet plan deleted",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Box minH="100vh" py={8}>
      <Flex direction="column" maxW="1200px" mx="auto">
        <Box mb={8}>
          <Flex justify="space-between" align="center" mb={6}>
            <Heading size="xl">
              {showSelector ? "Create New Diet Plan" : "Diet Planner"}
            </Heading>
            <Button
              onClick={() => {
                if (showSelector) {
                  // Going back to plans list
                  refreshPlans(true);
                  updatePlanType("");
                  setSelectedDisease("");
                  updateDietPlan(null);
                } else {
                  // Going to create new plan
                  setShowSelector(true);
                }
              }}
              colorScheme="teal"
              leftIcon={<FaPlus />}
              size="md"
            >
              {showSelector ? "Back to Plans" : "Create New Plan"}
            </Button>
          </Flex>

          {loading ? (
            <Box p={6}>
              <Alert
                status="info"
                variant="subtle"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                textAlign="center"
                height="200px"
              >
                <AlertIcon boxSize="40px" mr={0} />
                <AlertTitle mt={4} mb={1} fontSize="lg">
                  Loading your diet plans...
                </AlertTitle>
                <AlertDescription>
                  Please wait while we fetch your saved plans.
                </AlertDescription>
              </Alert>
            </Box>
          ) : showSelector ? (
            <PlannerContent />
          ) : (
            <Box>
              {Array.isArray(dietPlans) && dietPlans.length > 0 ? (
                <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
                  {dietPlans.map((plan) => (
                    <Card key={plan.id || `plan-${plan.name}-${Date.now()}`} variant="outline">
                      <CardHeader>
                        <Flex justify="space-between" align="center">
                          <Heading size="md">{plan.name || 'Diet Plan'}</Heading>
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
                            onClick={() => {
                              if (plan.type === "disease") {
                                updatePlanType("disease");
                                setSelectedDisease(plan.disease);
                              } else {
                                updatePlanType("normal");
                                updateDietPlan(plan);
                              }
                              onOpen();
                            }}
                          >
                            View Plan
                          </Button>
                          <Button
                            colorScheme="red"
                            size="sm"
                            flex="1"
                            onClick={() => deletePlan(plan.id)}
                          >
                            Delete
                          </Button>
                        </HStack>
                      </CardFooter>
                    </Card>
                  ))}
                </SimpleGrid>
              ) : (
                <Box p={6} textAlign="center">
                  <Alert 
                    status="info" 
                    borderRadius="lg"
                    flexDirection="column"
                    alignItems="center"
                    justifyContent="center"
                    textAlign="center"
                    py={6}
                  >
                    <AlertIcon boxSize="40px" mr={0} mb={4} />
                    <AlertTitle mb={2} fontSize="lg">No saved plans!</AlertTitle>
                    <AlertDescription maxW="sm">
                      Get started by clicking the "Create New Plan" button above to create your personalized diet plan.
                    </AlertDescription>
                    <Button
                      mt={6}
                      colorScheme="teal"
                      leftIcon={<FaPlus />}
                      onClick={() => {
                        setShowSelector(true);
                        setLoading(false);
                      }}
                    >
                      Create New Plan
                    </Button>
                  </Alert>
                </Box>
              )}
            </Box>
          )}
        </Box>

        <Modal isOpen={isOpen} onClose={onClose} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Diet Plan Details</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <DietPlanDisplay />
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="blue" mr={3} onClick={onClose}>
                Close
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </Flex>
    </Box>
  );
};

export default DietPlan;
