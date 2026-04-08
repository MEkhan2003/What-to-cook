import {
  Box,
  VStack,
  Heading,
  Text,
  Button,
  List,
  ListItem,
  ListIcon,
  useColorModeValue,
  Divider,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useToast,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
} from '@chakra-ui/react';
import { useAuth } from '../context/AuthContext';
import DietPlanProgress from './DietPlanProgress';
import { useState, useEffect } from 'react';
import PDFGenerator from './PDFGenerator';
import { MdCheckCircle } from 'react-icons/md';
import { useDietPlan } from '../context/DietPlanContext';
import { downloadPlanAsText, getDietPlan } from '../utils/dietPlans';
import { useDietProgress } from '../context/DietProgressContext';

const DietPlanDisplay = () => {
  const { selectedDisease, updatePlanType, setSelectedDisease, loadSavedPlans } = useDietPlan();
  const { user } = useAuth();
  const [showPDF, setShowPDF] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [savedPlanId, setSavedPlanId] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);
  const plan = getDietPlan(selectedDisease);
  const { getPlanProgress } = useDietProgress();
  
  console.log('DietPlanDisplay - Selected Disease:', selectedDisease);
  console.log('DietPlanDisplay - Retrieved Plan:', plan);
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const toast = useToast();

  // Check if the plan is already started when component mounts
  useEffect(() => {
    // Load saved plans when component mounts
    const plans = loadSavedPlans();
    setSavedPlans(plans);

    if (user?.id && plan) {
      const planId = `${selectedDisease}-${user.id}`;
      console.log('Checking plan progress with planId:', planId);
      const progress = getPlanProgress(planId);
      console.log('Found progress:', progress);
      if (progress) {
        setIsStarted(true);
        setSavedPlanId(planId);
      }
    } else {
      console.log('Cannot check progress - Missing required data:', {
        userId: user?.id,
        hasUser: !!user,
        hasPlan: !!plan,
        selectedDisease
      });
    }
  }, [user, selectedDisease, plan, getPlanProgress, loadSavedPlans]);

  const handleBack = () => {
    // If the plan is started, just go back to disease selection without resetting
    if (isStarted) {
      updatePlanType('disease');
    } else {
      // Only reset if the plan hasn't been started
      updatePlanType('disease');
      setSelectedDisease('');
    }
  };

  const handleDownload = () => {
    if (plan) {
      downloadPlanAsText({
        type: 'disease',
        disease: selectedDisease,
        ...plan.meals,
      });
    }
  };

  const handleStartPlan = async () => {
    console.log('Starting plan creation with disease:', selectedDisease);
    console.log('Current user:', user);
    console.log('Plan data:', plan);
    
    if (!user?.id) {
      console.error('No user ID found:', { user, userFields: user ? Object.keys(user) : [] });
      toast({
        title: 'Login Required',
        description: 'Please login to start tracking your diet plan progress',
        status: 'warning',
        duration: 3000,
      });
      return;
    }

    if (!plan?.meals) {
      console.error('Invalid plan data:', plan);
      toast({
        title: 'Error',
        description: 'Could not load the diet plan details. Please try again.',
        status: 'error',
        duration: 3000,
      });
      return;
    }

    try {
      // Create a unique ID with timestamp to ensure uniqueness
      const planId = `${selectedDisease}-${user.id}-${Date.now()}`;
      console.log('Generated Plan ID:', planId, 'for user:', user.id);
      
      // Create meals structure
      const mealsStructure = [
        { type: 'breakfast', name: plan.meals.breakfast, calories: 500 },
        { type: 'lunch', name: plan.meals.lunch, calories: 700 },
        { type: 'dinner', name: plan.meals.dinner, calories: 600 },
        { type: 'snacks', name: plan.meals.snacks, calories: 200 }
      ];
      console.log('Created meals structure:', mealsStructure);
      
      // Create weekly plan structure
      const weeklyPlanData = Array.from({ length: 7 }, () => ({
        meals: [...mealsStructure]
      }));

      // Create the complete plan
      const finalPlan = {
        id: planId,
        type: 'disease',
        disease: selectedDisease,
        name: plan.name || `${selectedDisease} Diet Plan`,
        weeklyPlan: weeklyPlanData,
        meals: plan.meals,  // Include the original meals data
        userId: user.id,
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        recommendations: plan.recommendations || [],
        restrictions: plan.restrictions || [],
        nutrients: plan.nutrients || {},
        duration: 7,
        status: 'active'  // Add status field
      };

      console.log('Creating new plan:', finalPlan);

      // Get existing plans and add the new one
      const existingPlansStr = localStorage.getItem('diet-plans');
      console.log('Existing plans string:', existingPlansStr);
      
      let existingPlans = [];
      try {
        existingPlans = JSON.parse(existingPlansStr || '[]');
        if (!Array.isArray(existingPlans)) {
          console.warn('Existing plans is not an array, resetting');
          existingPlans = [];
        }
      } catch (e) {
        console.error('Error parsing existing plans:', e);
        existingPlans = [];
      }

      console.log('Existing plans:', existingPlans);
      const updatedPlans = [...existingPlans, finalPlan];
      
      // Save everything to localStorage and update state
      try {
        // First verify we can stringify the data
        const plansJson = JSON.stringify(updatedPlans);
        console.log('Plans stringified successfully, saving to localStorage');
        
        // Save to localStorage
        localStorage.setItem('diet-plans', plansJson);
        
        // Verify the save was successful by reading it back
        const savedJson = localStorage.getItem('diet-plans');
        const savedPlans = JSON.parse(savedJson);
        
        if (!Array.isArray(savedPlans) || !savedPlans.some(p => p.id === finalPlan.id)) {
          throw new Error('Plan save verification failed');
        }
        
        console.log('Successfully saved and verified plans:', savedPlans);
        
        // Update local state
        setSavedPlans(savedPlans);
        setIsStarted(true);
        setSavedPlanId(planId);

        // Save to progress tracking
        const initialProgress = {
          completedMeals: {},
          startDate: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        };
        
        const progressKey = `diet-progress-${user.id}`;
        const existingProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
        const updatedProgress = {
          ...existingProgress,
          [planId]: initialProgress
        };
        localStorage.setItem(progressKey, JSON.stringify(updatedProgress));
        
        // Update the local state with the new plans
        setSavedPlans(savedPlans);
        
        // Dispatch events for real-time updates
        window.dispatchEvent(new CustomEvent('diet-plans-updated', {
          detail: { plans: savedPlans }
        }));
        
        window.dispatchEvent(new CustomEvent('diet-plan-updated', { 
          detail: { 
            type: 'add', 
            plan: finalPlan 
          }
        }));
      } catch (error) {
        console.error('Error saving plan to localStorage:', error);
        throw new Error('Failed to save plan to localStorage: ' + error.message);
      }

      // Initialize progress tracking
      const initialProgress = {
        completedMeals: {},
        startDate: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      };

      // Update progress in localStorage
      const progressKey = `diet-progress-${user.id}`;
      console.log('Creating progress with key:', progressKey);
      const existingProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
      const updatedProgress = {
        ...existingProgress,
        [planId]: initialProgress
      };
      localStorage.setItem(progressKey, JSON.stringify(updatedProgress));

      // Update state and show success message
      setIsStarted(true);
      setSavedPlanId(planId);
      
      toast({
        title: "Plan Started Successfully",
        description: "Your diet plan has been saved and started!",
        status: "success",
        duration: 2000,
        isClosable: true,
        onCloseComplete: () => {
          // Navigate back to plan list
          updatePlanType('');
          setSelectedDisease('');
        }
      });

      // Trigger storage event for other tabs
      window.dispatchEvent(new Event('storage'));

    } catch (error) {
      console.error('Error starting plan:', error);
      toast({
        title: "Error",
        description: "Failed to start the plan. Please try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  if (!plan) return null;

  const handleLoadPlan = (savedPlan) => {
    setSelectedDisease(savedPlan.disease);
    updatePlanType(savedPlan.type);
    setIsStarted(true);
    setSavedPlanId(`${savedPlan.disease}-${user.id}`);
  };

  return (
    <Box maxW="800px" mx="auto" p={8}>
      <VStack spacing={8} align="stretch">
        {!isStarted && savedPlans.length > 0 && (
          <Box p={6} borderWidth="1px" borderRadius="lg" borderColor={borderColor}>
            <Heading size="lg" mb={4}>Your Previous Diet Plans</Heading>
            <List spacing={3}>
              {savedPlans.map((savedPlan, index) => (
                <ListItem key={index} p={4} bg={cardBg} borderRadius="md" borderWidth="1px">
                  <VStack align="start" spacing={2}>
                    <Text fontWeight="bold">{savedPlan.name || `${savedPlan.disease} Diet Plan`}</Text>
                    <Text fontSize="sm" color="gray.500">
                      Created: {new Date(savedPlan.createdAt).toLocaleDateString()}
                    </Text>
                    <Button size="sm" colorScheme="blue" onClick={() => handleLoadPlan(savedPlan)}>
                      Continue This Plan
                    </Button>
                  </VStack>
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Heading size="xl">{plan.name}</Heading>
          <Button onClick={handleBack} colorScheme="gray">
            Back to Selection
          </Button>
        </Box>

        <Tabs variant="enclosed">
          <TabList>
            <Tab>Plan Details</Tab>
            {isStarted && <Tab>Progress Tracking</Tab>}
          </TabList>

          <TabPanels>
            <TabPanel p={0} pt={4}>
              <Box bg={cardBg} p={6} borderRadius="lg" borderWidth="1px" borderColor={borderColor}>
                <VStack spacing={6} align="stretch">
                  <Box>
                    <Heading size="md" mb={3}>Description</Heading>
                    <Text>{plan.description}</Text>
                  </Box>

                  {plan.recommendations && (
                    <Box>
                      <Heading size="md" mb={3}>Recommendations</Heading>
                      <List spacing={2}>
                        {plan.recommendations.map((rec, index) => (
                          <ListItem key={index} display="flex" alignItems="center">
                            <ListIcon as={MdCheckCircle} color="green.500" />
                            <Text>{rec}</Text>
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}

                  {plan.restrictions && (
                    <Box>
                      <Heading size="md" mb={3}>Foods to Avoid</Heading>
                      <List spacing={2}>
                        {plan.restrictions.map((restriction, index) => (
                          <ListItem key={index} display="flex" alignItems="center">
                            <ListIcon as={MdCheckCircle} color="red.500" />
                            <Text>{restriction}</Text>
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}

                  <Divider />

                  <Box>
                    <Heading size="md" mb={3}>Daily Meal Plan</Heading>
                    <VStack spacing={4} align="stretch">
                      {Object.entries(plan.meals).map(([meal, food]) => (
                        <Box key={meal} p={4} bg={useColorModeValue('gray.50', 'gray.600')} borderRadius="md">
                          <Text fontWeight="bold" mb={2}>
                            {meal.charAt(0).toUpperCase() + meal.slice(1)}
                          </Text>
                          <Text>{food}</Text>
                        </Box>
                      ))}
                    </VStack>
                  </Box>

                  {plan.nutrients && (
                    <>
                      <Divider />
                      <Box>
                        <Heading size="md" mb={3}>Nutritional Guidelines</Heading>
                        <VStack spacing={2} align="stretch">
                          {Object.entries(plan.nutrients).map(([nutrient, value]) => (
                            <Box key={nutrient} display="flex" justifyContent="space-between">
                              <Text fontWeight="bold">
                                {nutrient.charAt(0).toUpperCase() + nutrient.slice(1)}:
                              </Text>
                              <Text>{value}</Text>
                            </Box>
                          ))}
                        </VStack>
                      </Box>
                    </>
                  )}

                  <Box pt={6}>
                    <Button
                      colorScheme="blue"
                      size="lg"
                      width="100%"
                      mb={4}
                      onClick={handleStartPlan}
                      isDisabled={isStarted}
                    >
                      {isStarted ? 'Plan Started' : 'Start This Plan'}
                    </Button>
                    <Button
                      colorScheme="green"
                      size="lg"
                      width="100%"
                      mb={4}
                      onClick={handleDownload}
                    >
                      Download Plan
                    </Button>
                    <Button
                      colorScheme="teal"
                      size="lg"
                      width="100%"
                      onClick={() => setShowPDF(true)}
                    >
                      View as PDF
                    </Button>
                  </Box>
                </VStack>
              </Box>
            </TabPanel>

            {isStarted && savedPlanId && (
              <TabPanel>
                <DietPlanProgress 
                  plan={{ 
                    ...plan, 
                    id: savedPlanId,
                    userId: user?.id 
                  }} 
                />
              </TabPanel>
            )}
          </TabPanels>
        </Tabs>

        {showPDF && (
          <Modal isOpen={showPDF} onClose={() => setShowPDF(false)} size="4xl">
            <ModalOverlay />
            <ModalContent maxW="90vw" h="90vh">
              <ModalHeader>Diet Plan PDF Preview</ModalHeader>
              <ModalCloseButton />
              <ModalBody>
                <PDFGenerator plan={{
                  type: 'disease',
                  disease: selectedDisease,
                  createdAt: new Date(),
                  ...plan.meals
                }} />
              </ModalBody>
            </ModalContent>
          </Modal>
        )}
      </VStack>
    </Box>
  );
};

export default DietPlanDisplay;