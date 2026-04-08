import { createContext, useContext, useState } from 'react';

const DietPlanContext = createContext();

export function DietPlanProvider({ children }) {
  console.log('DietPlanProvider initialized');
  const [planType, setPlanType] = useState(''); // 'normal' or 'disease' or ''
  const [selectedDisease, setSelectedDisease] = useState('');
  const [dietPlan, setDietPlan] = useState({
    breakfast: '',
    lunch: '',
    dinner: '',
    snacks: ''
  });

  const resetState = () => {
    setPlanType('');
    setSelectedDisease('');
    setDietPlan({
      breakfast: '',
      lunch: '',
      dinner: '',
      snacks: ''
    });
  };

  const updatePlanType = (type) => {
    console.log('Updating plan type to:', type);
    setPlanType(type);
  };

  const handleDiseaseSelect = (disease) => {
    console.log('Setting selected disease to:', disease);
    if (disease) {
      console.log('Selecting disease plan:', disease);
      // Update plan type first
      setPlanType('disease');
      // Then set the selected disease
      setSelectedDisease(disease);
    } else {
      // If no disease is selected, reset to selection state
      setPlanType('disease');
      setSelectedDisease('');
    }
  };

  const updateDietPlan = (plan) => {
    setDietPlan(plan);
  };

  const saveDietPlan = async (plan) => {
    try {
      const planToSave = {
        ...plan,
        type: planType,
        disease: selectedDisease,
        createdAt: new Date().toISOString(),
        id: `${selectedDisease}-${Date.now()}`
      };

      // Get existing plans from localStorage
      let existingPlans = [];
      const existingPlansStr = localStorage.getItem('diet-plans');
      
      if (existingPlansStr) {
        try {
          existingPlans = JSON.parse(existingPlansStr);
          if (!Array.isArray(existingPlans)) {
            console.warn('Existing plans is not an array, resetting');
            existingPlans = [];
          }
        } catch (e) {
          console.error('Error parsing existing plans:', e);
          existingPlans = [];
        }
      }

      // Add new plan
      const updatedPlans = [...existingPlans, planToSave];
      
      // Save to localStorage
      localStorage.setItem('diet-plans', JSON.stringify(updatedPlans));
      console.log('Saved plan to localStorage:', planToSave);
      console.log('Updated plans in localStorage:', updatedPlans);

      return planToSave;
    } catch (error) {
      console.error('Error saving diet plan:', error);
      throw error;
    }
  };

  const loadSavedPlans = () => {
    const savedPlans = JSON.parse(localStorage.getItem('diet-plans') || '[]');
    return savedPlans;
  };

  const value = {
    planType,
    selectedDisease,
    dietPlan,
    updatePlanType,
    setSelectedDisease: handleDiseaseSelect,
    updateDietPlan,
    saveDietPlan,
    loadSavedPlans
  };

  return (
    <DietPlanContext.Provider value={value}>
      {children}
    </DietPlanContext.Provider>
  );
}

export function useDietPlan() {
  const context = useContext(DietPlanContext);
  if (!context) {
    throw new Error('useDietPlan must be used within a DietPlanProvider');
  }
  return context;
}