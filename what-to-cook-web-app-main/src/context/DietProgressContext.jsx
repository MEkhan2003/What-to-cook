import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const DietProgressContext = createContext();

export function DietProgressProvider({ children }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState({});

  // Load progress from localStorage when component mounts or user changes
  useEffect(() => {
    if (user) {
      const savedProgress = localStorage.getItem(`diet-progress-${user.uid}`);
      if (savedProgress) {
        setProgress(JSON.parse(savedProgress));
      }
    }
  }, [user]);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    if (user && Object.keys(progress).length > 0) {
      localStorage.setItem(`diet-progress-${user.uid}`, JSON.stringify(progress));
    }
  }, [progress, user]);

  const updatePlanProgress = (planId, data) => {
    setProgress(prev => ({
      ...prev,
      [planId]: {
        ...prev[planId],
        ...data,
        lastUpdated: new Date().toISOString()
      }
    }));
  };

  const completeDayMeal = (planId, day, meal) => {
    console.log('Completing meal:', { planId, day, meal });
    
    setProgress(prev => {
      const planProgress = prev[planId] || { completedMeals: {} };
      const mealKey = `day${day}-${meal}`;
      const isCompleted = planProgress.completedMeals[mealKey];
      
      const newProgress = {
        ...prev,
        [planId]: {
          ...planProgress,
          completedMeals: {
            ...planProgress.completedMeals,
            [mealKey]: !isCompleted // Toggle the completion status
          },
          lastUpdated: new Date().toISOString()
        }
      };
      
      console.log('Updated progress:', newProgress);
      
      // Save to localStorage immediately
      if (user) {
        localStorage.setItem(`diet-progress-${user.uid}`, JSON.stringify(newProgress));
      }
      
      return newProgress;
    });
  };

  const getPlanProgress = (planId) => {
    return progress[planId] || { completedMeals: {} };
  };

  const calculatePlanCompletion = (planId) => {
    const planProgress = progress[planId];
    if (!planProgress) return 0;

    const totalMeals = 28; // 7 days * 4 meals per day
    const completedMeals = Object.keys(planProgress.completedMeals || {}).length;
    return Math.round((completedMeals / totalMeals) * 100);
  };

  const value = {
    progress,
    updatePlanProgress,
    completeDayMeal,
    getPlanProgress,
    calculatePlanCompletion
  };

  return (
    <DietProgressContext.Provider value={value}>
      {children}
    </DietProgressContext.Provider>
  );
}

export function useDietProgress() {
  const context = useContext(DietProgressContext);
  if (!context) {
    throw new Error('useDietProgress must be used within a DietProgressProvider');
  }
  return context;
}