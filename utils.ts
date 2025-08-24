import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { User } from "@/context/AuthContext";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Harris-Benedict BMR Equation
const calculateBMR = (gender: 'male' | 'female', weight: number, height: number, age: number) => {
  if (gender === 'male') {
    return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  } else {
    return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }
};

const activityMultipliers = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extra_active: 1.9,
};

export function calculateDailyCalories(user: User | null): number {
    if (!user || !user.dob || !user.gender || !user.height || !user.weight || !user.activityLevel) {
        return 0;
    }
    const age = new Date().getFullYear() - new Date(user.dob).getFullYear();
    const bmr = calculateBMR(user.gender, user.weight, user.height, age);
    return Math.round(bmr * activityMultipliers[user.activityLevel]);
}
