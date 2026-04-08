import { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Button,
  Select,
  NumberInput,
  NumberInputField,
  Divider,
  useToast,
  Heading,
  Text,
  useColorModeValue,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
} from '@chakra-ui/react';
import PDFGenerator from './PDFGenerator';
import { useDietPlan } from '../context/DietPlanContext';
import { downloadPlanAsText } from '../utils/dietPlans';

const NormalPlannerForm = () => {
  const [showPDF, setShowPDF] = useState(false);
  const initialFormState = {
    name: '',
    age: '',
    weight: '',
    goal: '',
    activityLevel: '',
    breakfast: '',
    lunch: '',
    dinner: '',
    snacks: '',
    allergies: '',
    preferences: ''
  };
  const [formData, setFormData] = useState(initialFormState);
  
  const toast = useToast();
  const { saveDietPlan } = useDietPlan();
  const formBg = useColorModeValue('white', 'gray.700');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value || '' // Ensure value is never undefined
    }));
  };

  const handleNumberChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value || '' // Ensure value is never undefined
    }));
  };

  const validateForm = () => {
    const requiredFields = [
      'name',
      'age',
      'weight',
      'goal',
      'activityLevel',
      'breakfast',
      'lunch',
      'dinner'
    ];
    const emptyFields = requiredFields.filter(field => !formData[field]);
    
    if (emptyFields.length > 0) {
      toast({
        title: 'Required Fields Empty',
        description: `Please fill in: ${emptyFields.map(field => field.charAt(0).toUpperCase() + field.slice(1)).join(', ')}`,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return false;
    }

    // Validate numeric fields
    if (isNaN(formData.age) || formData.age < 1 || formData.age > 120) {
      toast({
        title: 'Invalid Age',
        description: 'Please enter a valid age between 1 and 120',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return false;
    }

    if (isNaN(formData.weight) || formData.weight < 1 || formData.weight > 300) {
      toast({
        title: 'Invalid Weight',
        description: 'Please enter a valid weight between 1 and 300 kg',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const savedPlan = await saveDietPlan(formData);
      toast({
        title: 'Diet Plan Saved',
        description: 'Your diet plan has been saved successfully.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      
      // Reset form after successful save
      setFormData(initialFormState);
    } catch (error) {
      toast({
        title: 'Error Saving Plan',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleDownload = () => {
    if (!validateForm()) return;
    downloadPlanAsText(formData);
  };

  return (
    <Box maxW="800px" mx="auto" p={8}>
      <VStack spacing={8} align="stretch">
        <Box textAlign="center">
          <Heading size="xl" mb={4}>Create Your Custom Diet Plan</Heading>
          <Text color="gray.500">
            Fill in your details and preferred meals for a personalized diet plan
          </Text>
        </Box>

        <Box
          as="form"
          onSubmit={handleSubmit}
          bg={formBg}
          p={6}
          borderRadius="lg"
          boxShadow="md"
        >
          <VStack spacing={6}>
            {/* Personal Information */}
            <FormControl isRequired>
              <FormLabel>Plan Name</FormLabel>
              <Input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Give your plan a name"
              />
            </FormControl>

            <HStack spacing={4} width="100%">
              <FormControl isRequired>
                <FormLabel>Age</FormLabel>
                <NumberInput
                  min={1}
                  max={120}
                  value={formData.age}
                  onChange={(value) => handleNumberChange('age', value)}
                >
                  <NumberInputField name="age" />
                </NumberInput>
              </FormControl>

              <FormControl isRequired>
                <FormLabel>Weight (kg)</FormLabel>
                <NumberInput
                  min={1}
                  max={300}
                  value={formData.weight}
                  onChange={(value) => handleNumberChange('weight', value)}
                >
                  <NumberInputField name="weight"
                    value={formData.weight}
                    onChange={(e) => handleChange({ target: { name: 'weight', value: e.target.value } })}
                  />
                </NumberInput>
              </FormControl>
            </HStack>

            <FormControl isRequired>
              <FormLabel>Goal</FormLabel>
              <Select
                name="goal"
                value={formData.goal}
                onChange={handleChange}
                placeholder="Select your goal"
              >
                <option value="weightLoss">Weight Loss</option>
                <option value="weightGain">Weight Gain</option>
                <option value="maintenance">Maintenance</option>
                <option value="muscleGain">Muscle Gain</option>
              </Select>
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Activity Level</FormLabel>
              <Select
                name="activityLevel"
                value={formData.activityLevel}
                onChange={handleChange}
                placeholder="Select your activity level"
              >
                <option value="sedentary">Sedentary (little or no exercise)</option>
                <option value="light">Light (exercise 1-3 times/week)</option>
                <option value="moderate">Moderate (exercise 3-5 times/week)</option>
                <option value="active">Active (exercise 6-7 times/week)</option>
                <option value="veryActive">Very Active (hard exercise daily)</option>
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Allergies</FormLabel>
              <Textarea
                name="allergies"
                value={formData.allergies}
                onChange={handleChange}
                placeholder="List any food allergies or restrictions"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Dietary Preferences</FormLabel>
              <Textarea
                name="preferences"
                value={formData.preferences}
                onChange={handleChange}
                placeholder="Any specific dietary preferences (e.g., vegetarian, low-carb)"
              />
            </FormControl>

            <Divider my={4} />

            {/* Meal Planning */}
            <Heading size="md" alignSelf="start">Meal Planning</Heading>

            <FormControl isRequired>
              <FormLabel>Breakfast</FormLabel>
              <Textarea
                name="breakfast"
                value={formData.breakfast}
                onChange={handleChange}
                placeholder="Enter your breakfast meal plan"
                resize="vertical"
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Lunch</FormLabel>
              <Textarea
                name="lunch"
                value={formData.lunch}
                onChange={handleChange}
                placeholder="Enter your lunch meal plan"
                resize="vertical"
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Dinner</FormLabel>
              <Textarea
                name="dinner"
                value={formData.dinner}
                onChange={handleChange}
                placeholder="Enter your dinner meal plan"
                resize="vertical"
              />
            </FormControl>

            <FormControl>
              <FormLabel>Snacks (Optional)</FormLabel>
              <Textarea
                name="snacks"
                value={formData.snacks}
                onChange={handleChange}
                placeholder="Enter your snacks (optional)"
                resize="vertical"
              />
            </FormControl>

            <Box width="100%" pt={4}>
              <Button
                colorScheme="blue"
                size="lg"
                width="100%"
                mb={4}
                type="submit"
              >
                Save Diet Plan
              </Button>
              <Button
                colorScheme="gray"
                size="lg"
                width="100%"
                mb={4}
                onClick={handleDownload}
              >
                Download as Text
              </Button>
              <Button
                colorScheme="green"
                size="lg"
                width="100%"
                onClick={() => {
                  if (validateForm()) {
                    setShowPDF(true);
                  }
                }}
              >
                View as PDF
              </Button>

              {/* PDF Modal */}
              {showPDF && (
                <Modal isOpen={showPDF} onClose={() => setShowPDF(false)} size="4xl">
                  <ModalOverlay />
                  <ModalContent maxW="90vw" h="90vh">
                    <ModalHeader>Diet Plan PDF Preview</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                      <PDFGenerator plan={{
                        type: 'normal',
                        createdAt: new Date(),
                        ...formData
                      }} />
                    </ModalBody>
                  </ModalContent>
                </Modal>
              )}
            </Box>
          </VStack>
        </Box>
      </VStack>
    </Box>
  );
};

export default NormalPlannerForm;