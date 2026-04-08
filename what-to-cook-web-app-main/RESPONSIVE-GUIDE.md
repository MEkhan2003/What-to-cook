# Responsive Design Guide for What to Cook Web App

This guide outlines the responsive design patterns to use across all pages in the application to ensure a consistent user experience on all device sizes.

## Breakpoints

Our theme uses the following breakpoints:

- `base`: Default for mobile devices (< 480px)
- `sm`: Small devices (≥ 480px)
- `md`: Medium devices (≥ 768px)
- `lg`: Large devices (≥ 992px)
- `xl`: Extra large devices (≥ 1280px)
- `2xl`: Extra extra large devices (≥ 1536px)

## General Responsive Patterns

### Layout Components

Use these responsive layout components consistently:

#### Container

```jsx
<Container maxW={{ base: "100%", md: "90%", lg: "1200px" }}>
  {/* Content */}
</Container>
```

#### Grid/SimpleGrid

For card layouts and content grids:

```jsx
<SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={{ base: 4, md: 6 }}>
  {/* Grid items */}
</SimpleGrid>
```

For two-column layouts:

```jsx
<Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: 4, md: 8 }}>
  <GridItem>
    {/* First column content */}
  </GridItem>
  <GridItem>
    {/* Second column content */}
  </GridItem>
</Grid>
```

#### Flex

For navigation and item alignment:

```jsx
<Flex 
  direction={{ base: "column", md: "row" }}
  align={{ base: "stretch", md: "center" }}
  justify="space-between"
  gap={{ base: 4, md: 6 }}
>
  {/* Flex items */}
</Flex>
```

### Typography

- Use responsive font sizes for headings:

```jsx
<Heading 
  as="h1" 
  size={{ base: "lg", md: "xl", lg: "2xl" }}
>
  Page Title
</Heading>
```

- For consistent text sizes:

```jsx
<Text fontSize={{ base: "sm", md: "md", lg: "lg" }}>
  Content text
</Text>
```

### Spacing

Use responsive spacing to adjust padding and margins:

```jsx
<Box 
  p={{ base: 4, md: 6, lg: 8 }}
  my={{ base: 2, md: 4 }}
>
  {/* Content */}
</Box>
```

### Images and Media

Make sure images are responsive:

```jsx
<Image 
  src={imageUrl}
  w="100%" 
  h="auto"
  maxH={{ base: "200px", md: "300px", lg: "400px" }}
  objectFit="cover"
/>
```

### Forms and Inputs

Adjust form layouts responsively:

```jsx
<VStack spacing={{ base: 4, md: 6 }}>
  <FormControl>
    <FormLabel>Label</FormLabel>
    <Input size={{ base: "md", lg: "lg" }} />
  </FormControl>
  
  {/* For multi-column forms */}
  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="100%">
    <FormControl>
      {/* Form field */}
    </FormControl>
    <FormControl>
      {/* Form field */}
    </FormControl>
  </SimpleGrid>
</VStack>
```

### Buttons

Adjust button sizes and widths:

```jsx
<Button 
  size={{ base: "md", lg: "lg" }}
  width={{ base: "100%", md: "auto" }}
>
  Button Text
</Button>
```

## Page-Specific Patterns

### Recipe Cards

```jsx
<SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing={{ base: 4, md: 6 }}>
  {recipes.map(recipe => (
    <Card key={recipe.id}>
      {/* Card content */}
    </Card>
  ))}
</SimpleGrid>
```

### Diet Plan Layout

```jsx
<SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
  <Card>
    {/* Plan details */}
  </Card>
  <Card>
    {/* Plan summary */}
  </Card>
</SimpleGrid>
```

### Forms and Settings Pages

```jsx
<VStack spacing={6} align="stretch" maxW={{ base: "100%", md: "600px" }} mx="auto">
  {/* Form elements */}
</VStack>
```

## Testing Responsive Designs

Always test your designs on:
1. Mobile phones (375px - 428px width)
2. Tablets (768px - 1024px width)
3. Laptops/Desktops (1024px+ width)

Use browser developer tools to simulate different screen sizes and test the responsive behavior of your components. 