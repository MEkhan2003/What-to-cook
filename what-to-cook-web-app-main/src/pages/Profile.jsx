import { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  Heading,
  Text,
  Button,
  FormControl,
  FormLabel,
  Input,
  useToast,
  Divider,
  HStack,
  Avatar,
  SimpleGrid,
  Card,
  CardBody,
  CardFooter,
  Image,
  Stack,
  Badge,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Alert,
  AlertIcon,
  Checkbox
} from '@chakra-ui/react';
import { useAuth } from '../context/AuthContext';
import { useDietProgress } from '../context/DietProgressContext';
import { useNavigate, useLocation } from 'react-router-dom';
import DietPlanProgress from '../components/DietPlanProgress';

const Profile = () => {
  const { user, updateUser, logout, removeRecipe } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [preferences, setPreferences] = useState({
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    dairyFree: false,
    lowCarb: false,
    keto: false,
    paleo: false,
    pescatarian: false,
  });
  const { progress, calculatePlanCompletion } = useDietProgress();
  const [activePlans, setActivePlans] = useState([]);
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
    
    // Load dietary preferences
    const savedPrefs = localStorage.getItem('dietary-preferences');
    if (savedPrefs) {
      setPreferences(JSON.parse(savedPrefs));
    }
    
    // Check if we have an active tab specified in the location state
    if (location.state?.activeTab !== undefined) {
      setActiveTabIndex(location.state.activeTab);
    }
  }, [user, location.state]);
  
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    
    if (!name || !email) {
      setError('Name and email are required');
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
      await updateUser({ name, email });
      toast({
        title: 'Profile updated',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleSavePreferences = () => {
    localStorage.setItem('dietary-preferences', JSON.stringify(preferences));
    toast({
      title: 'Preferences saved',
      status: 'success',
      duration: 2000,
      isClosable: true,
    });
  };
  
  const handleRemoveRecipe = async (recipeUri) => {
    try {
      await removeRecipe(recipeUri);
      toast({
        title: 'Recipe removed',
        status: 'success',
        duration: 2000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };
  
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };
  
  if (!user) {
    return (
      <Box>
        <Alert status="warning">
          <AlertIcon />
          Please log in to view your profile
        </Alert>
      </Box>
    );
  }
  
  return (
    <Box py={8}>
      <VStack spacing={8} align="stretch">
        <Heading size="xl" color="teal.600">My Profile</Heading>
        
        <Tabs colorScheme="teal" variant="enclosed-colored" index={activeTabIndex} onChange={setActiveTabIndex}>
          <TabList>
            <Tab>Profile Details</Tab>
            <Tab>Preferences</Tab>
            <Tab>Saved Recipes</Tab>
          </TabList>
          
          <TabPanels>
            <TabPanel>
              <Box 
                p={6} 
                borderWidth={1} 
                borderRadius="lg" 
                boxShadow="md"
                bg="white"
              >
                <HStack spacing={6} mb={6} align="flex-start">
                  <Avatar 
                    size="xl" 
                    name={user.name} 
                    bg="teal.500"
                  />
                  <VStack align="flex-start" spacing={1}>
                    <Heading size="lg">{user.name}</Heading>
                    <Text color="gray.600">{user.email}</Text>
                    <Text fontSize="sm" color="gray.500" mt={2}>
                      Member since {new Date(parseInt(user.id.split('_')[1])).toLocaleDateString()}
                    </Text>
                  </VStack>
                </HStack>
                
                <Divider my={6} />
                
                {error && (
                  <Alert status="error" mb={4} borderRadius="md">
                    <AlertIcon />
                    {error}
                  </Alert>
                )}
                
                <form onSubmit={handleUpdateProfile}>
                  <VStack spacing={4} align="flex-start">
                    <FormControl id="name" isRequired>
                      <FormLabel>Name</FormLabel>
                      <Input 
                        value={name} 
                        onChange={(e) => setName(e.target.value)}
                      />
                    </FormControl>
                    
                    <FormControl id="email" isRequired>
                      <FormLabel>Email</FormLabel>
                      <Input 
                        type="email"
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </FormControl>
                    
                    <Button
                      type="submit"
                      colorScheme="teal"
                      isLoading={isSubmitting}
                      mt={4}
                    >
                      Update Profile
                    </Button>
                  </VStack>
                </form>
                
                <Divider my={6} />
                
                <Button
                  variant="outline"
                  colorScheme="red"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </Box>
            </TabPanel>
            
            <TabPanel>
              <Box 
                p={6} 
                borderWidth={1} 
                borderRadius="lg" 
                boxShadow="md"
                bg="white"
              >
                <VStack spacing={6} align="stretch">
                  <Heading size="md">Dietary Preferences</Heading>
                  <Text>Select your dietary preferences to get personalized recipe suggestions</Text>
                  
                  <SimpleGrid columns={[1, 2, 3]} spacing={6} w="100%">
                    {Object.entries(preferences).map(([key, value]) => (
                      <Checkbox
                        key={key}
                        isChecked={value}
                        onChange={(e) =>
                          setPreferences((prev) => ({
                            ...prev,
                            [key]: e.target.checked,
                          }))
                        }
                      >
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
                      </Checkbox>
                    ))}
                  </SimpleGrid>
                  
                  <Button 
                    colorScheme="teal" 
                    alignSelf="flex-start"
                    onClick={handleSavePreferences}
                  >
                    Save Preferences
                  </Button>
                </VStack>
              </Box>
            </TabPanel>
            
            <TabPanel>
              <Box>
                <Heading size="md" mb={4}>Your Saved Recipes</Heading>
                
                {user.savedRecipes?.length === 0 ? (
                  <Alert status="info" borderRadius="md">
                    <AlertIcon />
                    You haven't saved any recipes yet. Browse recipes and save your favorites!
                  </Alert>
                ) : (
                  <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
                    {user.savedRecipes?.map((recipe) => (
                      <Card key={recipe.uri} maxW="sm" overflow="hidden">
                        <Image
                          src={recipe.image}
                          alt={recipe.label}
                          height="200px"
                          objectFit="cover"
                        />
                        <CardBody>
                          <Stack spacing={2}>
                            <Heading size="md">{recipe.label}</Heading>
                            <Text color="gray.500">
                              Source: {recipe.source}
                            </Text>
                            <Badge colorScheme="teal" alignSelf="flex-start">
                              Saved on {new Date(recipe.savedAt).toLocaleDateString()}
                            </Badge>
                          </Stack>
                        </CardBody>
                        <CardFooter>
                          <HStack spacing={2} width="100%">
                            <Button
                              as="a"
                              href={recipe.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              colorScheme="teal"
                              flex="1"
                            >
                              View Recipe
                            </Button>
                            <Button
                              colorScheme="red"
                              variant="outline"
                              onClick={() => handleRemoveRecipe(recipe.uri)}
                            >
                              Remove
                            </Button>
                          </HStack>
                        </CardFooter>
                      </Card>
                    ))}
                  </SimpleGrid>
                )}
              </Box>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </VStack>
    </Box>
  );
};

export default Profile; 