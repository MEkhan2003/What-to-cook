// Helper function to create a properly structured meal plan
export const createStructuredPlan = (planData, userId) => {
  const { plan, selectedDisease } = planData;
  
  // Create unique plan ID
  const planId = `${selectedDisease}-${userId}-${Date.now()}`;
  
  // Create meals structure
  const mealsStructure = [
    { type: 'breakfast', name: plan.meals.breakfast, calories: 500 },
    { type: 'lunch', name: plan.meals.lunch, calories: 700 },
    { type: 'dinner', name: plan.meals.dinner, calories: 600 },
    { type: 'snacks', name: plan.meals.snacks, calories: 200 }
  ];
  
  // Create weekly plan structure (properly, without reference issues)
  const weeklyPlanStructure = Array.from({ length: 7 }, () => ({
    meals: [...mealsStructure] // Create new array for each day
  }));

  // Create the complete plan object
  return {
    id: planId,
    type: 'disease',
    disease: selectedDisease,
    name: plan.name || `${selectedDisease} Diet Plan`,
    startDate: new Date().toISOString(),
    userId: userId,
    weeklyPlan: weeklyPlanStructure,
    meals: plan.meals,
    recommendations: plan.recommendations || [],
    restrictions: plan.restrictions || [],
    nutrients: plan.nutrients || {},
    duration: plan.duration || 7,
    createdAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString()
  };
};

// Helper function to save plan to localStorage
export const savePlanToStorage = (plan) => {
  try {
    const existingPlans = JSON.parse(localStorage.getItem('diet-plans') || '[]');
    const updatedPlans = [...existingPlans, plan];
    localStorage.setItem('diet-plans', JSON.stringify(updatedPlans));
    return true;
  } catch (error) {
    console.error('Error saving plan:', error);
    return false;
  }
};

// Helper function to get all saved plans
export const getSavedPlans = () => {
  try {
    return JSON.parse(localStorage.getItem('diet-plans') || '[]');
  } catch (error) {
    console.error('Error getting saved plans:', error);
    return [];
  }
};