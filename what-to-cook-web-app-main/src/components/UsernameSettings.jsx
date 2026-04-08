import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Text,
} from '@chakra-ui/react';

const UsernameSettings = ({ customTrigger }) => {
  const [username, setUsername] = useState('');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  // Load username from localStorage on component mount
  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  // Save username to localStorage
  const saveUsername = () => {
    if (!username.trim()) {
      toast({
        title: 'Username cannot be empty',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    localStorage.setItem('username', username);
    toast({
      title: 'Username saved',
      description: 'Your username has been updated for reviews.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
    onClose();
  };

  // If customTrigger is provided, clone it with the onOpen prop
  const trigger = customTrigger ? (
    // Clone the element and add the onOpen prop
    <Box onClick={onOpen} cursor="pointer">
      {customTrigger}
    </Box>
  ) : (
    // Default button trigger
    <Button size="sm" onClick={onOpen} colorScheme="gray" variant="outline">
      Set Username
    </Button>
  );

  return (
    <>
      {trigger}

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Set Your Username</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <FormLabel>Username</FormLabel>
              <Input
                placeholder="Enter a username for reviews"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={saveUsername}>
              Save
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default UsernameSettings; 