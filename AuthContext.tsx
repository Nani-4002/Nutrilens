
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { mockUsers } from '@/lib/mock-data';
import { useToast } from "@/hooks/use-toast";
import { format, subDays, startOfDay } from 'date-fns';


export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'admin' | 'user';
  dob?: string;
  location?: string;
  bio?: string;
  photoURL?: string;
  gender?: 'male' | 'female';
  height?: number; // in cm
  weight?: number; // in kg
  activityLevel?: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extra_active';
}

export interface DailyRecord {
    date: string; // YYYY-MM-DD
    calories: number;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  updateUser: (updatedData: Partial<User>) => Promise<boolean>;
  loading: boolean;
  consumedCalories: number;
  dailyRecords: DailyRecord[];
  addConsumedCalories: (calories: number) => void;
  resetConsumedCalories: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

let usersDB: User[] = [...mockUsers];

const todayKey = () => format(new Date(), 'yyyy-MM-dd');

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [dailyRecords, setDailyRecords] = useState<DailyRecord[]>([]);
  const router = useRouter();
  const { toast } = useToast();

  const consumedCalories = dailyRecords.find(r => r.date === todayKey())?.calories || 0;

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('nutrilens-user');
      if (storedUser) {
        const currentUser = JSON.parse(storedUser);
        setUser(currentUser);
        
        const storedRecords = localStorage.getItem(`nutrilens-records-${currentUser.id}`);
        if (storedRecords) {
          const parsedRecords: DailyRecord[] = JSON.parse(storedRecords);
          const sevenDaysAgo = startOfDay(subDays(new Date(), 7));
          const recentRecords = parsedRecords.filter(r => new Date(r.date) >= sevenDaysAgo);
          setDailyRecords(recentRecords);
        }
      }
    } catch (error) {
      console.error("Failed to parse from localStorage", error);
      localStorage.removeItem('nutrilens-user');
      localStorage.removeItem('nutrilens-records-`userId`');
    } finally {
      setLoading(false);
    }
  }, []);

  const persistRecords = (records: DailyRecord[], userId: string) => {
    const sevenDaysAgo = startOfDay(subDays(new Date(), 7));
    const recentRecords = records.filter(r => new Date(r.date) >= sevenDaysAgo);
    setDailyRecords(recentRecords);
    localStorage.setItem(`nutrilens-records-${userId}`, JSON.stringify(recentRecords));
  };


  const login = async (email: string, password: string): Promise<boolean> => {
    const foundUser = usersDB.find((u) => u.email === email && u.password === password);
    if (foundUser) {
      const { password: _, ...userToStore } = foundUser;
      setUser(userToStore);
      localStorage.setItem('nutrilens-user', JSON.stringify(userToStore));
      
      const storedRecords = localStorage.getItem(`nutrilens-records-${userToStore.id}`);
      if (storedRecords) {
        setDailyRecords(JSON.parse(storedRecords));
      } else {
        setDailyRecords([]);
      }
      return true;
    }
    return false;
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    if (usersDB.some((u) => u.email === email)) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: "An account with this email already exists.",
      });
      return false;
    }
    const newUser: User = {
      id: String(Date.now()),
      name,
      email,
      password,
      role: 'user',
    };
    usersDB.push(newUser);
    toast({
      title: "Registration Successful",
      description: "You can now log in with your new account.",
    });
    return true;
  };

  const logout = () => {
    setUser(null);
    setDailyRecords([]);
    localStorage.removeItem('nutrilens-user');
    // We don't remove the records on logout, so they persist for the user.
    router.push('/');
  };

  const updateUser = async (updatedData: Partial<User>): Promise<boolean> => {
    if (!user) return false;

    const userIndex = usersDB.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
        const updatedUserForDb = { ...usersDB[userIndex], ...updatedData };
        if (updatedData.height) updatedUserForDb.height = Number(updatedData.height);
        if (updatedData.weight) updatedUserForDb.weight = Number(updatedData.weight);
        usersDB[userIndex] = updatedUserForDb;
    }

    const updatedUser = { ...user, ...updatedData };
    if (updatedData.height) updatedUser.height = Number(updatedData.height);
    if (updatedData.weight) updatedUser.weight = Number(updatedData.weight);

    setUser(updatedUser);
    localStorage.setItem('nutrilens-user', JSON.stringify(updatedUser));
    
    toast({
      title: "Profile Updated",
      description: "Your information has been saved successfully.",
    });
    
    return true;
  };
  
  const addConsumedCalories = (calories: number) => {
    if (!user) return;
    const today = todayKey();
    const newRecords = [...dailyRecords];
    const todayRecordIndex = newRecords.findIndex(r => r.date === today);

    if (todayRecordIndex > -1) {
        newRecords[todayRecordIndex].calories += calories;
    } else {
        newRecords.push({ date: today, calories });
    }
    persistRecords(newRecords, user.id);
  };

  const resetConsumedCalories = () => {
    if (!user) return;
    const today = todayKey();
    const newRecords = dailyRecords.filter(r => r.date !== today);
    persistRecords(newRecords, user.id);
  };


  return (
    <AuthContext.Provider value={{ user, login, logout, register, loading, updateUser, consumedCalories, dailyRecords, addConsumedCalories, resetConsumedCalories }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
