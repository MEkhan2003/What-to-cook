import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Text,
  Flex,
  Textarea,
  VStack,
  HStack,
  Heading,
  Divider,
  Avatar,
  useToast,
  Badge,
  Icon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  FormControl,
  FormLabel,
  Select,
  useColorModeValue,
} from '@chakra-ui/react';
import { StarIcon } from '@chakra-ui/icons';

// Component for displaying a single review
const ReviewItem = ({ review }) => {
  const { username, rating, comment, date } = review;
  
  return (
    <Box 
      p={4} 
      borderWidth="1px" 
      borderRadius="md" 
      w="100%" 
      bg={useColorModeValue('white', 'gray.700')}
    >
      <Flex justify="space-between" mb={2}>
        <HStack>
          <Avatar size="sm" name={username} />
          <Text fontWeight="bold">{username}</Text>
        </HStack>
        <HStack>
          {Array(5)
            .fill("")
            .map((_, i) => (
              <StarIcon
                key={i}
                color={i < rating ? "yellow.400" : "gray.300"}
              />
            ))}
        </HStack>
      </Flex>
      <Text mb={2}>{comment}</Text>
      <Text fontSize="sm" color="gray.500">
        {new Date(date).toLocaleDateString()}
      </Text>
    </Box>
  );
};

// Main review system component
const ReviewSystem = ({ recipeId, recipeName }) => {
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: "",
  });
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  
  // Load reviews from localStorage when component mounts
  useEffect(() => {
    const storedReviews = localStorage.getItem('recipe-reviews');
    if (storedReviews) {
      const allReviews = JSON.parse(storedReviews);
      // Filter reviews for this specific recipe
      const recipeReviews = allReviews.filter(r => r.recipeId === recipeId);
      setReviews(recipeReviews);
    }
  }, [recipeId]);
  
  // Handle saving a new review
  const handleSubmitReview = () => {
    if (!newReview.comment.trim()) {
      toast({
        title: "Review cannot be empty",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    // Create new review object
    const review = {
      id: Date.now(),
      recipeId,
      recipeName,
      username: localStorage.getItem('username') || 'Anonymous User',
      rating: parseInt(newReview.rating),
      comment: newReview.comment,
      date: new Date().toISOString(),
    };
    
    // Get existing reviews
    const storedReviews = localStorage.getItem('recipe-reviews');
    let allReviews = storedReviews ? JSON.parse(storedReviews) : [];
    
    // Add new review
    allReviews.push(review);
    
    // Save to localStorage
    localStorage.setItem('recipe-reviews', JSON.stringify(allReviews));
    
    // Update state
    setReviews([...reviews, review]);
    
    // Reset form and close modal
    setNewReview({ rating: 5, comment: "" });
    onClose();
    
    toast({
      title: "Review submitted!",
      description: "Thank you for sharing your experience.",
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };
  
  return (
    <Box mt={6} w="100%">
      <Flex justifyContent="space-between" alignItems="center" mb={4}>
        <Heading size="md">Recipe Reviews ({reviews.length})</Heading>
        <Button colorScheme="teal" onClick={onOpen}>
          Write a Review
        </Button>
      </Flex>
      
      {reviews.length > 0 ? (
        <VStack spacing={4} align="stretch">
          {reviews.map((review) => (
            <ReviewItem key={review.id} review={review} />
          ))}
        </VStack>
      ) : (
        <Box p={4} borderWidth="1px" borderRadius="md" textAlign="center">
          <Text>No reviews yet. Be the first to review this recipe!</Text>
        </Box>
      )}
      
      {/* Review Modal */}
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Review for {recipeName}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl mb={4}>
              <FormLabel>Rating</FormLabel>
              <Select 
                value={newReview.rating} 
                onChange={(e) => setNewReview({...newReview, rating: e.target.value})}
              >
                <option value="5">5 Stars - Excellent</option>
                <option value="4">4 Stars - Very Good</option>
                <option value="3">3 Stars - Good</option>
                <option value="2">2 Stars - Fair</option>
                <option value="1">1 Star - Poor</option>
              </Select>
            </FormControl>
            <FormControl>
              <FormLabel>Your Review</FormLabel>
              <Textarea 
                placeholder="Share your experience with this recipe..." 
                value={newReview.comment}
                onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                h="150px"
              />
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="teal" onClick={handleSubmitReview}>
              Submit Review
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ReviewSystem; 