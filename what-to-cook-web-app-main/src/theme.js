import { extendTheme } from '@chakra-ui/react'
import { mode } from '@chakra-ui/theme-tools'

const theme = extendTheme({
  config: {
    initialColorMode: 'light',
    useSystemColorMode: false,
  },
  styles: {
    global: (props) => ({
      'html, body': {
        bg: mode('gray.50', 'gray.800')(props),
        color: mode('gray.800', 'gray.100')(props),
        minHeight: '100vh',
        transition: 'all 0.3s ease',
      },
      '#root': {
        minHeight: '100vh',
      },
      '.recipe-card': {
        bg: mode('white', 'gray.700')(props),
        color: mode('gray.800', 'gray.100')(props),
        borderColor: mode('gray.200', 'gray.600')(props),
        _hover: {
          transform: 'translateY(-2px)',
          boxShadow: mode('lg', 'dark-lg')(props),
        },
      },
      '.nav-bg': {
        bg: mode('teal.500', 'teal.600')(props),
      },
      '.card-shadow': {
        boxShadow: mode('0 4px 6px rgba(0,0,0,0.1)', '0 4px 6px rgba(0,0,0,0.2)')(props),
      },
      '.text-secondary': {
        color: mode('gray.600', 'gray.400')(props),
      },
      '.border-color': {
        borderColor: mode('gray.200', 'gray.700')(props),
      }
    }),
  },
  colors: {
    brand: {
      50: '#f7fafc',
      100: '#edf2f7',
      500: '#718096',
      600: '#4a5568',
      900: '#1a202c',
    },
    teal: {
      50: '#E6FFFA',
      100: '#B2F5EA',
      200: '#81E6D9',
      300: '#4FD1C5',
      400: '#38B2AC',
      500: '#319795',
      600: '#2C7A7B',
      700: '#285E61',
      800: '#234E52',
      900: '#1D4044',
    },
  },
  fonts: {
    heading: '"Poppins", sans-serif',
    body: '"Inter", sans-serif',
  },
  breakpoints: {
    sm: '30em',    // 480px
    md: '48em',    // 768px
    lg: '62em',    // 992px
    xl: '80em',    // 1280px
    '2xl': '96em', // 1536px
  },
  components: {
    Button: {
      defaultProps: {
        colorScheme: 'teal',
      },
    },
    Link: {
      baseStyle: {
        _hover: {
          textDecoration: 'none',
        },
      },
    },
    Container: {
      baseStyle: {
        maxW: { base: '100%', md: '90%', lg: '1200px' },
        px: { base: 4, md: 6 },
      }
    },
    Heading: {
      baseStyle: {
        fontFamily: '"Poppins", sans-serif',
      },
      sizes: {
        xl: {
          fontSize: { base: '2xl', md: '3xl', lg: '4xl' },
        },
        lg: {
          fontSize: { base: 'xl', md: '2xl' },
        },
        md: {
          fontSize: { base: 'lg', md: 'xl' },
        },
      },
    },
    Card: {
      baseStyle: {
        p: { base: 3, md: 5 }
      },
    },
    // Styles for custom recipe badges
    Badge: {
      variants: {
        diet: (props) => ({
          bg: mode('green.100', 'green.800')(props),
          color: mode('green.800', 'green.100')(props),
          fontWeight: 'medium',
          borderRadius: 'full',
          px: 2,
        }),
        time: (props) => ({
          bg: mode('blue.100', 'blue.800')(props),
          color: mode('blue.800', 'blue.100')(props),
          fontWeight: 'medium',
          borderRadius: 'full',
          px: 2,
        }),
        ingredient: (props) => ({
          bg: mode('purple.100', 'purple.800')(props),
          color: mode('purple.800', 'purple.100')(props),
          fontWeight: 'medium',
          borderRadius: 'full',
          px: 2,
        }),
      }
    },
  },
})

export default theme 