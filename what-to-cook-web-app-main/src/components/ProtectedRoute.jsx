import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useToast } from '@chakra-ui/react';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const toast = useToast();

  useEffect(() => {
    if (!isAuthenticated && !loading) {
      toast({
        title: 'Authentication required',
        description: 'Please log in to access this page',
        status: 'warning',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
    }
  }, [isAuthenticated, loading, toast]);

  if (loading) {
    return null; // Or a loading spinner
  }

  return isAuthenticated ? children : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
};

export default ProtectedRoute; 