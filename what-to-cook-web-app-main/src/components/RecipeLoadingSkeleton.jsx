import React from 'react';
import { 
  Box, 
  VStack, 
  HStack, 
  Skeleton, 
  SkeletonText, 
  SimpleGrid,
  useColorModeValue 
} from '@chakra-ui/react';

const RecipeCardSkeleton = () => {
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  
  return (
    <Box 
      borderWidth="1px" 
      borderRadius="lg" 
      overflow="hidden"
      bg={bgColor}
      borderColor={borderColor}
      height="100%"
      className="recipe-card card-shadow"
    >
      <Skeleton height="200px" width="100%" />
      
      <Box p={4}>
        <SkeletonText mt={2} noOfLines={2} spacing="2" skeletonHeight="4" />
        
        <HStack mt={4} mb={3}>
          <Skeleton height="20px" width="80px" />
          <Skeleton height="20px" width="60px" />
        </HStack>
        
        <Skeleton height="60px" mt={4} width="100%" />
        
        <HStack mt={6} spacing={2}>
          <Skeleton height="36px" width="80%" />
          <Skeleton height="36px" width="15%" />
        </HStack>
      </Box>
    </Box>
  );
};

const RecipeLoadingSkeleton = ({ count = 6 }) => {
  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
      {Array(count).fill(0).map((_, i) => (
        <RecipeCardSkeleton key={i} />
      ))}
    </SimpleGrid>
  );
};

export default RecipeLoadingSkeleton; 