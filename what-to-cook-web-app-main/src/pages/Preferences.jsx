import {
  VStack,
  Heading,
  Checkbox,
  Button,
  useToast,
  Text,
  SimpleGrid,
} from '@chakra-ui/react'
import { useState, useEffect } from 'react'

const Preferences = () => {
  const [preferences, setPreferences] = useState({
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    dairyFree: false,
    lowCarb: false,
    keto: false,
    paleo: false,
    pescatarian: false,
  })
  const toast = useToast()

  useEffect(() => {
    const savedPrefs = localStorage.getItem('dietary-preferences')
    if (savedPrefs) {
      setPreferences(JSON.parse(savedPrefs))
    }
  }, [])

  const handleSave = () => {
    localStorage.setItem('dietary-preferences', JSON.stringify(preferences))
    toast({
      title: 'Preferences saved',
      status: 'success',
      duration: 2000,
      isClosable: true,
    })
  }

  return (
    <VStack spacing={8} py={8}>
      <Heading>Dietary Preferences</Heading>
      <Text>Select your dietary preferences to get personalized recipe suggestions</Text>
      
      <SimpleGrid columns={[1, 2, 3]} spacing={6} w="100%" maxW="800px">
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

      <Button colorScheme="teal" size="lg" onClick={handleSave}>
        Save Preferences
      </Button>
    </VStack>
  )
}

export default Preferences 