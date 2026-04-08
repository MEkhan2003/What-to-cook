import React, { useEffect, useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  Box,
  Text,
  Alert,
  AlertIcon,
  useToast
} from '@chakra-ui/react';

// In a full implementation, you would need to import and configure Quagga
// For this demonstration, we'll simulate the scanning functionality

const BarcodeScannerModal = ({ isOpen, onClose, onScan }) => {
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(false);
  const toast = useToast();

  useEffect(() => {
    // Start the scanner when the modal opens
    if (isOpen) {
      startScanner();
    }
    
    // Clean up when the modal closes
    return () => {
      if (scanning) {
        stopScanner();
      }
    };
  }, [isOpen]);

  const startScanner = () => {
    setScanning(true);
    setError(null);
    
    // In a real implementation, we would initialize Quagga here
    // For now, we'll just show a simulated scanner interface
    
    console.log('Scanner started');
    
    // Simulate potential scanner errors
    // Uncomment to test error handling
    /*
    setTimeout(() => {
      setError('Unable to access camera. Please make sure you have given permission to access your camera.');
      setScanning(false);
    }, 1000);
    */
  };

  const stopScanner = () => {
    // In a real implementation, we would stop Quagga here
    setScanning(false);
    console.log('Scanner stopped');
  };

  const simulateScan = () => {
    // Simulate a successful barcode scan
    const testBarcode = '8901234567890';
    
    toast({
      title: 'Barcode detected',
      description: `Detected barcode: ${testBarcode}`,
      status: 'success',
      duration: 2000,
      isClosable: true,
    });
    
    // Delay the callback slightly to allow the toast to be seen
    setTimeout(() => {
      if (onScan) {
        onScan(testBarcode);
      }
      onClose();
    }, 1000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Scan Product Barcode</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {error ? (
            <Alert status="error" mb={4}>
              <AlertIcon />
              {error}
            </Alert>
          ) : null}
          
          <Box 
            id="scanner-container" 
            bg="gray.100" 
            h="300px" 
            mb={4} 
            borderRadius="md"
            display="flex"
            alignItems="center"
            justifyContent="center"
            flexDirection="column"
          >
            {scanning ? (
              <>
                <Text fontSize="lg" mb={2}>Point your camera at a barcode</Text>
                <Text color="gray.500">Keep the barcode centered in view</Text>
              </>
            ) : (
              <Text color="gray.500">Scanner not active</Text>
            )}
          </Box>
          
          <Text fontSize="sm" color="gray.500">
            Position the barcode within the scanner frame for best results.
            Make sure the barcode is well-lit and not blurry.
          </Text>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button 
            colorScheme="teal" 
            onClick={simulateScan}
            isDisabled={!scanning}
          >
            Simulate Scan
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default BarcodeScannerModal; 