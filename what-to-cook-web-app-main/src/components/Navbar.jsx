import { useState } from 'react'
import { 
  Box, 
  Flex, 
  Link, 
  Heading, 
  Button, 
  Icon, 
  Menu, 
  MenuButton, 
  MenuList, 
  MenuItem, 
  Avatar, 
  HStack, 
  Image, 
  Text, 
  IconButton, 
  Drawer,
  DrawerBody, 
  DrawerHeader, 
  DrawerOverlay, 
  DrawerContent, 
  DrawerCloseButton,
  VStack,
  useDisclosure,
  useBreakpointValue,
  Divider,
  SimpleGrid,
  MenuDivider,
  usePrefersReducedMotion,
  Badge
} from '@chakra-ui/react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { 
  HamburgerIcon, 
  SettingsIcon, 
  InfoIcon,
  SearchIcon,
  ChevronDownIcon,
  StarIcon,
  LockIcon,
  UnlockIcon,
  AtSignIcon,
  CalendarIcon,
  CloseIcon,
  ChevronRightIcon,
  MoonIcon,
  SunIcon
} from '@chakra-ui/icons'
import { FaCarrot, FaLeaf, FaDrumstickBite, FaMugHot, FaUtensils, FaBreadSlice, FaCalculator, FaHome, FaUser, FaHeart } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import UsernameSettings from './UsernameSettings'
import { keyframes } from '@emotion/react'
import { useTheme } from '../context/ThemeContext'
import { useFavorites } from '../context/FavoritesContext'

const Navbar = () => {
  // For authentication
  const { user, logout, isAuthenticated } = useAuth();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { darkMode, toggleDarkMode } = useTheme();
  const displayMode = useBreakpointValue({ 
    base: "mobile", 
    sm: "mobile",
    md: "tablet", 
    lg: "desktop" 
  });
  const location = useLocation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const navigate = useNavigate();
  const { favorites } = useFavorites();

  // Define the animation
  const bounce = keyframes`
    0% { transform: scale(1); }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); }
  `;

  const animation = prefersReducedMotion
    ? undefined
    : `${bounce} 2s ease-in-out infinite`;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  const isActivePath = (path) => {
    return location.pathname === path;
  };

  const NavLinks = ({ mode = "desktop", onLinkClick = () => {} }) => {
    const isMobile = mode === "mobile";
    const isTablet = mode === "tablet";

  return (
    <>
        <Link
          as={RouterLink}
          to="/"
          color={isMobile ? "teal.600" : "white"}
          fontWeight="medium"
          _hover={{ textDecoration: 'none', color: isMobile ? 'teal.400' : 'teal.100' }}
          display="flex"
          alignItems="center"
          gap={2}
          p={isMobile ? 2 : isTablet ? 1 : 0}
          borderRadius={isMobile || isTablet ? "md" : "none"}
          bg={(isMobile || isTablet) && isActivePath('/') ? "teal.50" : "transparent"}
          onClick={onLinkClick}
          fontSize={isTablet ? "sm" : "md"}
        >
          <Box 
            animation={isActivePath('/') ? animation : undefined}
            bg={isActivePath('/') ? "rgba(255, 255, 255, 0.2)" : "transparent"}
            p={1}
            borderRadius="md"
            transition="all 0.3s"
          >
            <Icon 
              as={FaHome} 
              boxSize={isTablet ? 4 : 5} 
              color={isActivePath('/') ? "yellow.300" : "inherit"}
            />
          </Box>
          {!isTablet && "Home"}
        </Link>
        <Link
          as={RouterLink}
          to="/ingredients"
          color={isMobile ? "teal.600" : "white"}
          fontWeight="medium"
          _hover={{ textDecoration: 'none', color: isMobile ? 'teal.400' : 'teal.100' }}
          display="flex"
          alignItems="center"
          gap={2}
          p={isMobile ? 2 : isTablet ? 1 : 0}
          borderRadius={isMobile || isTablet ? "md" : "none"}
          bg={(isMobile || isTablet) && isActivePath('/ingredients') ? "teal.50" : "transparent"}
          onClick={onLinkClick}
          fontSize={isTablet ? "sm" : "md"}
        >
          <Icon as={SearchIcon} boxSize={isTablet ? 4 : 5} />
          {!isTablet && "My Ingredients"}
        </Link>
        
        {/* Add Favorites Link */}
        <Link
          as={RouterLink}
          to="/favorites"
          color={isMobile ? "teal.600" : "white"}
          fontWeight="medium"
          _hover={{ textDecoration: 'none', color: isMobile ? 'teal.400' : 'teal.100' }}
          display="flex"
          alignItems="center"
          gap={2}
          p={isMobile ? 2 : isTablet ? 1 : 0}
          borderRadius={isMobile || isTablet ? "md" : "none"}
          bg={(isMobile || isTablet) && isActivePath('/favorites') ? "teal.50" : "transparent"}
          onClick={onLinkClick}
          position="relative"
          fontSize={isTablet ? "sm" : "md"}
        >
          <Icon as={FaHeart} boxSize={isTablet ? 4 : 5} color={isActivePath('/favorites') ? "red.300" : "inherit"} />
          {!isTablet && "Favorites"}
          {favorites.length > 0 && (
            <Box
              position="absolute"
              top={0}
              right={-2}
              bg="red.500"
              borderRadius="full"
              width="18px"
              height="18px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              fontSize="xs"
              fontWeight="bold"
              color="white"
              transform="translateY(-5px)"
            >
              {favorites.length}
            </Box>
          )}
        </Link>
        
        {/* Recipes dropdown menu */}
        {isMobile ? (
          // For mobile, just show all links separately
          <>
            <Link
              as={RouterLink}
              to="/recipes"
              color="teal.600"
              fontWeight="medium"
              _hover={{ textDecoration: 'none', color: 'teal.400' }}
              display="flex"
              alignItems="center"
              gap={2}
              p={2}
              borderRadius="md"
              bg={isActivePath('/recipes') ? "teal.50" : "transparent"}
              onClick={onLinkClick}
            >
              <Icon as={HamburgerIcon} boxSize={5} />
              All Recipes
            </Link>
            <Text fontSize="sm" fontWeight="medium" color="gray.500" mt={2} mb={1} pl={2}>
              Recipe Categories:
            </Text>
            <Link
              as={RouterLink}
              to="/recipes?category=vegetarian"
              color="teal.600"
              fontWeight="medium"
              _hover={{ textDecoration: 'none', color: 'teal.400' }}
              display="flex"
              alignItems="center"
              gap={2}
              p={2}
              borderRadius="md"
              onClick={onLinkClick}
              pl={4}
            >
              <Icon as={FaCarrot} boxSize={4} color="green.500" />
              Vegetarian
            </Link>
            <Link
              as={RouterLink}
              to="/recipes?category=non-vegetarian"
              color="teal.600"
              fontWeight="medium"
              _hover={{ textDecoration: 'none', color: 'teal.400' }}
              display="flex"
              alignItems="center"
              gap={2}
              p={2}
              borderRadius="md"
              onClick={onLinkClick}
              pl={4}
            >
              <Icon as={FaDrumstickBite} boxSize={4} color="red.500" />
              Non-Vegetarian
            </Link>
            <Link
              as={RouterLink}
              to="/recipes?category=vegan"
              color="teal.600"
              fontWeight="medium"
              _hover={{ textDecoration: 'none', color: 'teal.400' }}
              display="flex"
              alignItems="center"
              gap={2}
              p={2}
              borderRadius="md"
              onClick={onLinkClick}
              pl={4}
            >
              <Icon as={FaLeaf} boxSize={4} color="teal.500" />
              Vegan
            </Link>
            <Link
              as={RouterLink}
              to="/recipes?category=breakfast"
              color="teal.600"
              fontWeight="medium"
              _hover={{ textDecoration: 'none', color: 'teal.400' }}
              display="flex"
              alignItems="center"
              gap={2}
              p={2}
              borderRadius="md"
              onClick={onLinkClick}
              pl={4}
            >
              <Icon as={FaMugHot} boxSize={4} color="orange.500" />
              Breakfast
            </Link>
            <Link
              as={RouterLink}
              to="/recipes?category=lunch"
              color="teal.600"
              fontWeight="medium"
              _hover={{ textDecoration: 'none', color: 'teal.400' }}
              display="flex"
              alignItems="center"
              gap={2}
              p={2}
              borderRadius="md"
              onClick={onLinkClick}
              pl={4}
            >
              <Icon as={FaUtensils} boxSize={4} color="blue.500" />
              Lunch
            </Link>
            <Link
              as={RouterLink}
              to="/recipes?category=dinner"
              color="teal.600"
              fontWeight="medium"
              _hover={{ textDecoration: 'none', color: 'teal.400' }}
              display="flex"
              alignItems="center"
              gap={2}
              p={2}
              borderRadius="md"
              onClick={onLinkClick}
              pl={4}
            >
              <Icon as={FaUtensils} boxSize={4} color="purple.500" />
              Dinner
            </Link>
          </>
        ) : (
          // For desktop and tablet
          <Menu>
            <MenuButton
              as={Link}
              color={isTablet ? undefined : "white"}
              fontWeight="medium"
              _hover={{ textDecoration: 'none', color: isTablet ? 'teal.400' : 'teal.100' }}
              display="flex"
              alignItems="center"
              gap={2}
              p={isTablet ? 1 : 0}
            >
              <Flex alignItems="center">
                <Icon as={HamburgerIcon} boxSize={isTablet ? 4 : 5} mr={1} />
                {!isTablet && "Recipes"}
                <ChevronDownIcon boxSize={4} />
              </Flex>
            </MenuButton>
            <MenuList>
              <MenuItem as={RouterLink} to="/recipes" icon={<HamburgerIcon />}>
                All Recipes
              </MenuItem>
              <MenuDivider />
              <Text fontSize="xs" color="gray.500" ml={3} mt={1} mb={1}>
                CATEGORIES
              </Text>
              <MenuItem as={RouterLink} to="/recipes?category=vegetarian" icon={<FaCarrot />}>
                Vegetarian
              </MenuItem>
              <MenuItem as={RouterLink} to="/recipes?category=non-vegetarian" icon={<FaDrumstickBite />}>
                Non-Vegetarian
              </MenuItem>
              <MenuItem as={RouterLink} to="/recipes?category=vegan" icon={<FaLeaf />}>
                Vegan
              </MenuItem>
              <MenuItem as={RouterLink} to="/recipes?category=gluten-free" icon={<FaBreadSlice />}>
                Gluten-Free
              </MenuItem>
              <MenuDivider />
              <Text fontSize="xs" color="gray.500" ml={3} mt={1} mb={1}>
                MEAL TYPES
              </Text>
              <MenuItem as={RouterLink} to="/recipes?category=breakfast" icon={<FaMugHot />}>
                Breakfast
              </MenuItem>
              <MenuItem as={RouterLink} to="/recipes?category=lunch" icon={<FaUtensils />}>
                Lunch
              </MenuItem>
              <MenuItem as={RouterLink} to="/recipes?category=dinner" icon={<FaUtensils />}>
                Dinner
              </MenuItem>
            </MenuList>
          </Menu>
        )}
        
        {/* Rest of the links */}
        <Link
          as={RouterLink}
          to="/diet-plan"
          color={isMobile ? "teal.600" : "white"}
          fontWeight="medium"
          _hover={{ textDecoration: 'none', color: isMobile ? 'teal.400' : 'teal.100' }}
          display="flex"
          alignItems="center"
          gap={2}
          p={isMobile ? 2 : isTablet ? 1 : 0}
          borderRadius={isMobile || isTablet ? "md" : "none"}
          bg={(isMobile || isTablet) && isActivePath('/diet-plan') ? "teal.50" : "transparent"}
          onClick={onLinkClick}
          fontSize={isTablet ? "sm" : "md"}
        >
          <Icon as={FaCalculator} boxSize={isTablet ? 4 : 5} />
          {!isTablet && "Diet Planner"}
        </Link>
      </>
    );
  };

  return (
    <>
      <Box bg="teal.500" px={4} py={3} position="sticky" top={0} zIndex={10} className="nav-bg">
        <Flex maxW="1200px" mx="auto" align="center" justify="space-between">
          <HStack spacing={2}>
            <Image 
              src="https://cdn-icons-png.flaticon.com/512/1830/1830839.png" 
              alt="Recipe logo" 
              boxSize={{ base: "32px", md: "28px", lg: "35px" }}
            />
            <Heading as="h1" size="lg" color="white" fontFamily="'Poppins', sans-serif" fontWeight="bold" letterSpacing="wide">
              <Link as={RouterLink} to="/" _hover={{ textDecoration: 'none' }}>
                <Text as="span" bgGradient="linear(to-r, white, teal.100)" bgClip="text" fontSize={{ base: "xl", md: "lg", lg: "2xl" }}>
                  Smart Recipe Finder
                </Text>
              </Link>
            </Heading>
          </HStack>

          {/* Desktop Navigation */}
          <Flex gap={6} align="center" display={{ base: 'none', lg: 'flex' }}>
            <NavLinks mode="desktop" />
            
            {/* Dark Mode Toggle */}
            <IconButton
              aria-label="Toggle dark mode"
              icon={darkMode ? <SunIcon /> : <MoonIcon />}
              variant="ghost"
              color="white"
              onClick={toggleDarkMode}
              _hover={{ color: 'teal.100', bg: 'whiteAlpha.200' }}
            />
            
            {isAuthenticated ? (
              <Menu>
                <MenuButton>
                  <Avatar size="sm" name={user?.name || 'User'} bg="teal.300" />
                </MenuButton>
                <MenuList>
                  <MenuItem as={RouterLink} to="/profile" icon={<AtSignIcon />}>My Profile</MenuItem>
                  <MenuItem as={RouterLink} to="/favorites" icon={<StarIcon />}>
                    Favorites
                    {favorites.length > 0 && (
                      <Badge ml={2} colorScheme="red" borderRadius="full">
                        {favorites.length}
                      </Badge>
                    )}
                  </MenuItem>
                  <MenuItem as={RouterLink} to="/diet-plan" icon={<FaCalculator />}>Diet Planner</MenuItem>
                  <MenuDivider />
                  <MenuItem onClick={(e) => { e.preventDefault(); }}>
                    <UsernameSettings customTrigger={<Text>Set Username</Text>} />
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem onClick={handleLogout} icon={<UnlockIcon />}>Log Out</MenuItem>
                </MenuList>
              </Menu>
            ) : (
              <HStack spacing={2}>
                <Button
                  as={RouterLink}
                  to="/login"
                  colorScheme="whiteAlpha"
                  variant="outline"
                  size="sm"
                >
                  Log In
                </Button>
              <Button
                  as={RouterLink}
                  to="/signup"
                colorScheme="white"
                variant="solid"
                size="sm"
                bg="whiteAlpha.300"
                _hover={{ bg: 'whiteAlpha.400' }}
              >
                  Sign Up
              </Button>
              </HStack>
            )}
          </Flex>

          {/* Tablet Navigation */}
          <HStack spacing={2} display={{ base: 'none', md: 'flex', lg: 'none' }}>
            <Flex gap={2} align="center">
              <NavLinks mode="tablet" />
              {isAuthenticated ? (
                <Menu>
                  <MenuButton>
                    <Avatar size="sm" name={user?.name || 'User'} bg="teal.300" />
                  </MenuButton>
                  <MenuList>
                    <MenuItem as={RouterLink} to="/profile">My Profile</MenuItem>
                    <MenuItem as={RouterLink} to="/favorites">Favorites</MenuItem>
                    <MenuItem as={RouterLink} to="/diet-plan">Diet Planner</MenuItem>
                    <MenuDivider />
                    <MenuItem onClick={(e) => { e.preventDefault(); }}>
                      <UsernameSettings customTrigger={<Text>Set Username</Text>} />
                    </MenuItem>
                    <MenuDivider />
                    <MenuItem onClick={handleLogout}>Log Out</MenuItem>
                  </MenuList>
                </Menu>
              ) : (
                <IconButton
                  as={RouterLink}
                  to="/login"
                  aria-label="Sign In"
                  icon={<LockIcon />}
                  size="sm"
                  colorScheme="whiteAlpha"
                />
              )}
            </Flex>
          </HStack>

          {/* Mobile Menu Button */}
          <HStack display={{ base: 'flex', md: 'none' }}>
            {/* Dark Mode Toggle for Mobile */}
            <IconButton
              aria-label="Toggle dark mode"
              icon={darkMode ? <SunIcon /> : <MoonIcon />}
              variant="ghost"
              color="white"
              size="sm"
              onClick={toggleDarkMode}
              _hover={{ color: 'teal.100', bg: 'whiteAlpha.200' }}
            />
            
            <IconButton
              aria-label="Open menu"
              icon={
                isOpen ? <CloseIcon w={3} h={3} /> : <HamburgerIcon w={5} h={5} />
              }
              display={{ base: 'flex', md: 'none' }}
              onClick={onOpen}
              colorScheme="whiteAlpha"
            />
          </HStack>
        </Flex>
      </Box>

      {/* Mobile Drawer */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="sm">
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton color="white" />
          <DrawerHeader bg="teal.500" color="white" className="nav-bg">
            <HStack>
              <Image 
                src="https://cdn-icons-png.flaticon.com/512/1830/1830839.png" 
                alt="Recipe logo" 
                boxSize="24px"
              />
              <Text>Smart Recipe Finder</Text>
            </HStack>
          </DrawerHeader>
          <DrawerBody bg="gray.50" p={0}>
            <Flex 
              justify="space-between" 
              align="center" 
              py={3} 
              borderBottomWidth="1px" 
              borderBottomColor="gray.200"
              className="border-color"
              mb={4}
            >
              <Text fontWeight="medium">Theme</Text>
              <Button
                onClick={toggleDarkMode}
                leftIcon={darkMode ? <SunIcon /> : <MoonIcon />}
                variant="ghost"
                size="sm"
              >
                {darkMode ? 'Light Mode' : 'Dark Mode'}
              </Button>
            </Flex>
            
            <VStack spacing={0} align="stretch">
              <Box p={4} bg="white">
                <Text fontWeight="bold" fontSize="lg" mb={2}>Main Navigation</Text>
                <VStack spacing={1} align="stretch">
                  <NavLinks mode="mobile" onLinkClick={onClose} />
                </VStack>
              </Box>
              
              <Box p={4} mt={2} bg="white">
                <Text fontWeight="bold" fontSize="lg" mb={2}>Account</Text>
                {isAuthenticated ? (
                  <VStack align="stretch">
                    <HStack mb={3}>
                      <Avatar size="sm" name={user?.name || 'User'} bg="teal.300" />
                      <Text fontWeight="bold">{user?.name}</Text>
                    </HStack>
                    <Link 
                      as={RouterLink} 
                      to="/profile" 
                      onClick={onClose}
                      display="flex"
                      alignItems="center"
                      gap={2}
                      p={2}
                      borderRadius="md"
                      _hover={{ bg: 'teal.50', color: 'teal.500' }}
                    >
                      <Icon as={AtSignIcon} boxSize={5} />
                      My Profile
                    </Link>
                    <Link 
                      as={RouterLink} 
                      to="/favorites" 
                      onClick={onClose}
                      display="flex"
                      alignItems="center"
                      gap={2}
                      p={2}
                      borderRadius="md"
                      _hover={{ bg: 'teal.50', color: 'teal.500' }}
                    >
                      <Icon as={StarIcon} boxSize={5} />
                      Favorites
                    </Link>
                    <Link 
                      as={RouterLink} 
                      to="/diet-plan" 
                      onClick={onClose}
                      display="flex"
                      alignItems="center"
                      gap={2}
                      p={2}
                      borderRadius="md"
                      _hover={{ bg: 'teal.50', color: 'teal.500' }}
                    >
                      <Icon as={FaCalculator} boxSize={5} />
                      Diet Planner
                    </Link>
                    <Box p={2}>
                      <UsernameSettings customTrigger={<Text color="teal.600" fontWeight="medium">Set Username</Text>} />
                    </Box>
                    <Button 
                      size="md" 
                      onClick={() => {
                        handleLogout();
                        onClose();
                      }}
                      mt={3}
                      leftIcon={<UnlockIcon />}
                      colorScheme="gray"
                      variant="outline"
                    >
                      Log Out
                    </Button>
                  </VStack>
                ) : (
                  <VStack spacing={3}>
                    <Button
                      w="full"
                      colorScheme="teal"
                      as={RouterLink}
                      to="/login"
                      onClick={onClose}
                      leftIcon={<LockIcon />}
                    >
                      Log In
                    </Button>
                    <Button
                      w="full"
                      variant="outline"
                      colorScheme="teal"
                      as={RouterLink}
                      to="/signup"
                      onClick={onClose}
                    >
                      Sign Up
                    </Button>
                  </VStack>
                )}
              </Box>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  )
}

export default Navbar 