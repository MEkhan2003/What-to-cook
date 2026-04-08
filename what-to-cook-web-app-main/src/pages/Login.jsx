import { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  FormControl, 
  FormLabel, 
  Input, 
  VStack, 
  Heading, 
  Text, 
  Link as ChakraLink, 
  InputGroup, 
  InputRightElement, 
  IconButton,
  useToast,
  Alert,
  AlertIcon,
  FormErrorMessage,
  Divider,
  HStack,
  Code
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  const toast = useToast();
  const navigate = useNavigate();
  const { login } = useAuth();
  
  // Show demo login info toast on component mount
  useEffect(() => {
    toast({
      title: 'Demo Mode Active',
      description: 'Use email: test@example.com with any password to login',
      status: 'info',
      duration: 10000,
      isClosable: true,
      position: 'top'
    });
  }, [toast]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
      await login(email, password);
      toast({
        title: 'Login successful',
        description: 'Welcome back to Smart Recipe Finder!',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      navigate('/');
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const clearLocalStorage = () => {
    localStorage.removeItem('recipe_finder_user');
    localStorage.removeItem('recipe_finder_users_db');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast({
      title: 'Storage cleared',
      description: 'All user data has been removed from local storage',
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };
  
  return (
    <Box 
      maxW="md" 
      mx="auto" 
      mt={8} 
      p={8} 
      borderWidth={1} 
      borderRadius="lg" 
      boxShadow="lg"
      bg="white"
    >
      <VStack spacing={6} align="stretch">
        <Heading textAlign="center" color="teal.500">Log In</Heading>
        
        {error && (
          <Alert status="error" borderRadius="md">
            <AlertIcon />
            {error}
          </Alert>
        )}
        
        <Alert status="info" borderRadius="md">
          <AlertIcon />
          <Box>
            <Text>Demo credentials:</Text>
            <Text><strong>Email:</strong> <Code>test@example.com</Code></Text>
            <Text><strong>Password:</strong> any password works</Text>
          </Box>
        </Alert>
        
        <form onSubmit={handleSubmit}>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>Email address</FormLabel>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
              />
            </FormControl>
            
            <FormControl isRequired>
              <FormLabel>Password</FormLabel>
              <InputGroup>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <InputRightElement>
                  <IconButton
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    icon={showPassword ? <ViewOffIcon /> : <ViewIcon />}
                    variant="ghost"
                    onClick={() => setShowPassword(!showPassword)}
                  />
                </InputRightElement>
              </InputGroup>
            </FormControl>
            
            <Button
              type="submit"
              colorScheme="teal"
              size="lg"
              width="full"
              mt={4}
              isLoading={isSubmitting}
              loadingText="Logging in"
            >
              Log In
            </Button>
          </VStack>
        </form>
        
        <Text textAlign="center">
          Don't have an account?{' '}
          <ChakraLink as={RouterLink} to="/signup" color="teal.500">
            Sign up
          </ChakraLink>
        </Text>

        <Divider my={4} />
        
        <Box textAlign="center">
          <Text fontSize="sm" mb={2}>Having trouble logging in?</Text>
          <Button 
            onClick={clearLocalStorage} 
            size="sm" 
            colorScheme="red" 
            variant="outline"
          >
            Clear Stored User Data
          </Button>
        </Box>
      </VStack>
    </Box>
  );
};

export default Login; 