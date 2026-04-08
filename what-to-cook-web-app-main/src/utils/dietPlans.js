export const diseaseDiets = {
  diabetes: {
    name: 'Diabetes Diet Plan',
    description: 'A balanced diet plan for managing blood sugar levels',
    recommendations: [
      'Monitor carbohydrate intake',
      'Choose foods with low glycemic index',
      'Eat regular, balanced meals',
      'Include fiber-rich foods',
      'Limit sugary foods and drinks'
    ],
    restrictions: [
      'Sugary beverages',
      'Refined carbohydrates',
      'Processed snacks',
      'High-fat dairy products'
    ],
    meals: {
      breakfast: 'Oats with nuts & skimmed milk',
      lunch: 'Grilled chicken + green salad',
      snacks: 'Apple or handful of almonds',
      dinner: 'Brown rice + steamed vegetables'
    },
    nutrients: {
      calories: '1800-2200 per day',
      protein: '15-20% of total calories',
      carbs: '45-60% of total calories',
      fats: '20-35% of total calories',
      fiber: '25-30g per day'
    }
  },
  hypertension: {
    name: 'Hypertension Diet Plan',
    description: 'Low-sodium diet plan for managing blood pressure',
    recommendations: [
      'Reduce sodium intake',
      'Increase potassium-rich foods',
      'Limit processed foods',
      'Stay hydrated',
      'Regular exercise'
    ],
    meals: {
      breakfast: 'Whole wheat bread + boiled eggs',
      lunch: 'Grilled fish + mixed veggies',
      snacks: 'Low-fat yogurt with fruits',
      dinner: 'Soup + whole grain bread'
    }
  },
  obesity: {
    name: 'Weight Management Diet',
    description: 'Low-calorie, nutrient-rich diet for healthy weight loss',
    recommendations: [
      'Portion control',
      'Regular physical activity',
      'High-fiber foods',
      'Lean protein sources',
      'Avoid processed foods'
    ],
    meals: {
      breakfast: 'Green smoothie (spinach, banana, flax seeds)',
      lunch: 'Quinoa + steamed veggies',
      snacks: 'Carrot & cucumber sticks',
      dinner: 'Grilled salmon + broccoli'
    }
  }
};

export const getDietPlan = (disease) => {
  if (!disease) return null;
  return diseaseDiets[disease.toLowerCase()];
};

export const downloadPlanAsText = (plan) => {
  if (!plan) return;
  
  let content = [
    `Diet Plan Type: ${plan.type}`,
    plan.disease ? `Disease: ${plan.disease}` : '',
    '\nMeals:'
  ];

  // Add meals if they exist in the plan object
  if (plan.meals) {
    Object.entries(plan.meals).forEach(([meal, food]) => {
      content.push(`${meal.charAt(0).toUpperCase() + meal.slice(1)}: ${food}`);
    });
  } else {
    // Fallback to direct meal properties
    if (plan.breakfast) content.push(`Breakfast: ${plan.breakfast}`);
    if (plan.lunch) content.push(`Lunch: ${plan.lunch}`);
    if (plan.dinner) content.push(`Dinner: ${plan.dinner}`);
    if (plan.snacks) content.push(`Snacks: ${plan.snacks}`);
  }

  content = content.join('\n');

  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `diet-plan-${plan.disease || 'normal'}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};