
'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import Link from 'next/link';
import { Button } from '../ui/button';
import { Calculator, AlertTriangle, User } from 'lucide-react';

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

export function CalorieCalculator() {
  const { user } = useAuth();

  if (!user || !user.dob || !user.gender || !user.height || !user.weight || !user.activityLevel) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Incomplete Profile</AlertTitle>
        <AlertDescription>
          Please complete your profile to calculate your daily calorie needs. You need to provide your
          date of birth, gender, height, weight, and activity level.
           <Button asChild variant="link" className="p-1 h-auto">
             <Link href="/profile">Go to Profile</Link>
           </Button>
        </AlertDescription>
      </Alert>
    );
  }

  const age = new Date().getFullYear() - new Date(user.dob).getFullYear();
  const bmr = calculateBMR(user.gender, user.weight, user.height, age);
  const dailyCalories = Math.round(bmr * activityMultipliers[user.activityLevel]);

  return (
    <Card className="shadow-lg animate-fadeIn">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          <Calculator className="h-8 w-8 text-primary" />
          Your Estimated Daily Needs
        </CardTitle>
        <CardDescription>
          This is an estimate of the calories you need per day to maintain your current weight.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-center p-8 bg-primary/10 rounded-lg">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">You need approximately</p>
            <p className="text-5xl font-bold text-primary">{dailyCalories.toLocaleString()}</p>
            <p className="text-lg text-muted-foreground">calories per day</p>
          </div>
        </div>
        <Alert variant="default">
          <User className="h-4 w-4" />
          <AlertTitle>Based on Your Profile:</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5 mt-2 text-sm">
              <li><span className="font-semibold">Age:</span> {age} years</li>
              <li><span className="font-semibold">Gender:</span> {user.gender.charAt(0).toUpperCase() + user.gender.slice(1)}</li>
              <li><span className="font-semibold">Height:</span> {user.height} cm</li>
              <li><span className="font-semibold">Weight:</span> {user.weight} kg</li>
              <li>
                <span className="font-semibold">Activity Level:</span> {user.activityLevel.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </li>
            </ul>
          </AlertDescription>
        </Alert>
        <p className="text-xs text-muted-foreground text-center pt-4">
          Disclaimer: This calculator provides an estimate and should not be used for medical purposes. Consult with a healthcare professional for personalized advice.
        </p>
      </CardContent>
    </Card>
  );
}
