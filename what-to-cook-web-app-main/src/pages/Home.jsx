import { Box, Heading, Text, Button, VStack, HStack, Divider, Container, SimpleGrid, Flex, Icon, Center, ScaleFade, Fade, useDisclosure } from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { useNavigate } from 'react-router-dom'
import { SearchIcon, InfoIcon, SettingsIcon, StarIcon } from '@chakra-ui/icons'
import { FaAppleAlt, FaCarrot, FaLeaf, FaDrumstickBite, FaUtensils, FaMugHot, FaBreadSlice, FaQuoteLeft, FaHeart, FaRegClock, FaUserCog } from 'react-icons/fa'
import { useEffect } from 'react'
import RecipeOfTheDay from '../components/RecipeOfTheDay'
import { useTheme } from '../context/ThemeContext'

// Animation keyframes
const fadeIn = keyframes`
  0% { opacity: 0; transform: translateY(20px); }
  100% { opacity: 1; transform: translateY(0); }
`;

const CategoryCard = ({ title, icon, description, color, onClick }) => (
  <Flex
    direction="column"
    align="center"
    p={4}
    bg="white"
    boxShadow="md"
    borderRadius="lg"
    cursor="pointer"
    onClick={onClick}
    transition="all 0.3s"
    _hover={{ transform: 'translateY(-5px)', boxShadow: 'lg' }}
    textAlign="center"
  >
    <Flex 
      bg={`${color}.100`} 
      color={`${color}.600`} 
      p={3} 
      borderRadius="full" 
      boxSize="60px"
      justify="center"
      align="center"
      mb={4}
    >
      <Icon as={icon} boxSize="30px" />
    </Flex>
    <Heading size="md" mb={2}>{title}</Heading>
    <Text color="gray.600" fontSize="sm">{description}</Text>
  </Flex>
);

// Stylish quote component
const RecipeQuote = ({ text, author }) => (
  <Box 
    p={6} 
    bg="rgba(255, 255, 255, 0.85)" 
    borderRadius="xl" 
    boxShadow="xl"
    position="relative"
    maxW="800px"
    mx="auto"
    my={8}
  >
    <Icon as={FaQuoteLeft} position="absolute" top={3} left={3} color="teal.200" boxSize="30px" opacity={0.7} />
    <Box pt={6} pl={6}>
      <Text fontSize="xl" fontStyle="italic" fontWeight="medium" letterSpacing="wide" color="gray.800">
        {text}
      </Text>
      <Text mt={4} fontWeight="bold" textAlign="right" color="teal.600">— {author}</Text>
    </Box>
  </Box>
);

// Feature box with animation
const FeatureBox = ({ icon, title, description, delay }) => {
  // Use string template literal instead of direct animation value assignment
  const animationStyle = {
    opacity: 0,
    animation: `${fadeIn} 0.8s ease-out forwards`,
    animationDelay: `${delay}s`
  };
  
  return (
    <Box 
      p={5} 
      bg="white" 
      borderRadius="lg" 
      boxShadow="md"
      sx={animationStyle}
      transition="transform 0.3s"
      _hover={{ transform: 'scale(1.03)', boxShadow: 'lg' }}
    >
      <Flex align="center" mb={3}>
        <Center bg="teal.50" boxSize="40px" borderRadius="full" color="teal.500" mr={3}>
          <Icon as={icon} boxSize="20px" />
        </Center>
        <Heading size="md">{title}</Heading>
      </Flex>
      <Text color="gray.600">{description}</Text>
    </Box>
  );
};

const Home = () => {
  const navigate = useNavigate()
  const { isOpen, onToggle } = useDisclosure({ defaultIsOpen: true })
  const { darkMode } = useTheme();

  useEffect(() => {
    console.log('Home component mounted');
  }, []);

  const navigateToCategory = (category) => {
    navigate('/recipes', { state: { selectedCategory: category } });
  };
  
  const navigateToPreferences = () => {
    navigate('/profile', { state: { activeTab: 1 } }); // Index 1 is the Preferences tab
  };

  return (
    <Box
      bgImage="url('https://images.unsplash.com/photo-1498837167922-ddd27525d352')"
      bgSize="cover"
      bgPosition="center"
      minH="calc(100vh - 76px)"
      position="relative"
    >
      <Box
        position="absolute"
        top="0"
        left="0"
        right="0"
        bottom="0"
        bg={darkMode ? "rgba(0, 0, 0, 0.8)" : "rgba(255, 255, 255, 0.85)"}
        transition="background-color 0.3s ease"
      />
      <Container maxW="1200px" position="relative" zIndex="1">
        <ScaleFade in={isOpen} initialScale={0.9}>
          <VStack spacing={8} py={10} textAlign="center">
            <Heading 
              as="h1" 
              size="2xl" 
              bgGradient="linear(to-r, teal.400, purple.200)"
              bgClip="text"
              fontFamily="'Poppins', sans-serif"
              fontWeight="extrabold"
              letterSpacing="tight"
              textShadow="0 0 30px rgba(0,255,220,0.3)"
              lineHeight="1.2"
              textTransform="uppercase"
              pb={2}
            >
              Welcome to Smart Recipe Finder
            </Heading>
            
            <Text 
              fontSize={{ base: "lg", md: "xl", lg: "2xl" }} 
              maxW="800px" 
              color={darkMode ? "white" : "gray.700"}
              fontWeight="light"
              letterSpacing="wide"
              lineHeight="1.6"
              textShadow="0 2px 10px rgba(0,0,0,0.3)"
              sx={{
                opacity: 0,
                animation: `${fadeIn} 1s ease-out forwards`,
                animationDelay: '0.5s'
              }}
              className="text-secondary"
            >
              Transform your ingredients into <Box as="span" fontWeight="bold" color="teal.200">culinary masterpieces</Box> with our intelligent recipe finder
            </Text>
            
            {/* Recipe of the Day Section */}
            <Box width="100%" my={6}>
              <RecipeOfTheDay />
            </Box>
            
            <RecipeQuote 
              text="Cooking is like love. It should be entered into with abandon or not at all."
              author="Harriet Van Horne"
            />

            <Box width="100%" py={5}>
              <Heading 
                as="h2" 
                size="lg" 
                color={darkMode ? "white" : "gray.700"}
                position="relative" 
                display="inline-block"
                _after={{
                  content: '""',
                  width: '40%',
                  height: '4px',
                  position: 'absolute',
                  bottom: '-10px',
                  left: '30%',
                  bg: 'teal.400',
                  borderRadius: 'full'
                }}
              >
                Discover Your Perfect Meal
              </Heading>
              
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8} mt={16} mb={12}>
                <FeatureBox 
                  icon={FaHeart} 
                  title="Personalized Recipes" 
                  description="Find dishes that match your taste preferences and dietary requirements."
                  delay={0.2}
                />
                <FeatureBox 
                  icon={FaUtensils} 
                  title="Cook With What You Have" 
                  description="Enter your available ingredients and get creative recipe ideas instantly."
                  delay={0.4}
                />
                <FeatureBox 
                  icon={FaRegClock} 
                  title="Save Time Planning" 
                  description="Quick filters for meal types and cooking times help you find the perfect recipe."
                  delay={0.6}
                />
              </SimpleGrid>
            </Box>
            
            <VStack spacing={6} width="100%" maxW="800px">
              <Heading 
                as="h2" 
                size="lg" 
                bgGradient="linear(to-r, teal.100, cyan.100)" 
                bgClip="text"
                letterSpacing="1px"
              >
          Find recipes your way
        </Heading>
              <Divider borderColor="teal.200" width="150px" borderWidth="2px" opacity="0.7" />
              
              <Box p={5} shadow="md" borderWidth="1px" borderRadius="lg" width="100%" bg="rgba(255, 255, 255, 0.9)">
                <Heading fontSize="xl" mb={4} color="teal.600">By Ingredients</Heading>
                <Text mb={4} fontSize="md" lineHeight="tall">
            Have ingredients but don't know what to cook? Enter what you have in your kitchen, and we'll find recipes you can make.
          </Text>
                <Button colorScheme="teal" onClick={() => navigate('/ingredients')} leftIcon={<SearchIcon />}>
            Search by Ingredients
          </Button>
        </Box>
        
              <Box p={5} shadow="md" borderWidth="1px" borderRadius="lg" width="100%" bg="rgba(255, 255, 255, 0.9)">
                <Heading fontSize="xl" mb={4} color="teal.600">Set Your Preferences</Heading>
                <Text mb={4} fontSize="md" lineHeight="tall">
                  Customize your dietary preferences to get personalized recipe recommendations.
                </Text>
                <Button colorScheme="purple" onClick={navigateToPreferences} leftIcon={<Icon as={FaUserCog} />}>
                  Manage Preferences
                </Button>
              </Box>
              
              <Box p={5} shadow="md" borderWidth="1px" borderRadius="lg" width="100%" bg="rgba(255, 255, 255, 0.9)">
                <Heading fontSize="xl" mb={4} color="teal.600">Browse by Category</Heading>
                <Text mb={6} fontSize="md" lineHeight="tall">
                  Explore recipes by dietary preferences and meal types.
          </Text>
                
                <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
                  <CategoryCard 
                    title="Vegetarian" 
                    icon={FaCarrot} 
                    color="green" 
                    description="Plant-based recipes"
                    onClick={() => navigateToCategory('vegetarian')}
                  />
                  <CategoryCard 
                    title="Non-Vegetarian" 
                    icon={FaDrumstickBite} 
                    color="red" 
                    description="Meat-based dishes"
                    onClick={() => navigateToCategory('non-vegetarian')}
                  />
                  <CategoryCard 
                    title="Vegan" 
                    icon={FaLeaf} 
                    color="teal" 
                    description="100% plant-based"
                    onClick={() => navigateToCategory('vegan')}
                  />
                  <CategoryCard 
                    title="Gluten Free" 
                    icon={FaBreadSlice} 
                    color="orange" 
                    description="No gluten content"
                    onClick={() => navigateToCategory('gluten-free')}
                  />
                </SimpleGrid>
                
                <HStack spacing={4} justify="center" mt={6}>
                  <Button 
                    colorScheme="teal" 
                    variant="outline" 
                    onClick={() => navigateToCategory('breakfast')}
                  >
                    Breakfast
                  </Button>
                  <Button 
                    colorScheme="teal" 
                    variant="outline" 
                    onClick={() => navigateToCategory('lunch')}
                  >
                    Lunch
                  </Button>
                  <Button 
                    colorScheme="teal" 
                    variant="outline" 
                    onClick={() => navigateToCategory('dinner')}
                  >
                    Dinner
                  </Button>
                </HStack>
                
                <Button 
                  colorScheme="teal" 
                  variant="solid" 
                  onClick={() => navigate('/recipes')}
                  mt={6}
                  width={{ base: "100%", md: "auto" }}
                >
                  View All Recipes
          </Button>
        </Box>
      </VStack>
    </VStack>
        </ScaleFade>
      </Container>
    </Box>
  )
}

export default Home 