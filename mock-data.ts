
import { User } from '@/context/AuthContext';

export const mockUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@nutrilens.com', password: 'adminpassword', role: 'admin' },
  { id: '2', name: 'Alice', email: 'alice@example.com', password: 'password123', role: 'user', dob: '1995-05-10', location: 'New York, USA', bio: 'Foodie and photographer.', gender: 'female', height: 165, weight: 60, activityLevel: 'lightly_active' },
  { id: '3', name: 'Bob', email: 'bob@example.com', password: 'password123', role: 'user', dob: '1990-08-15', location: 'London, UK', bio: 'Fitness enthusiast.', gender: 'male', height: 180, weight: 80, activityLevel: 'moderately_active' },
  { id: '4', name: 'Charlie', email: 'charlie@example.com', password: 'password123', role: 'user' },
  { id: '5', name: 'Diana', email: 'diana@example.com', password: 'password123', role: 'user', location: 'Paris, France' },
];

export const userActivity = [
    { id: '2', logins: 25, uploads: 15, lastLogin: '2023-10-26T10:00:00Z' },
    { id: '3', logins: 15, uploads: 5, lastLogin: '2023-10-25T12:30:00Z' },
    { id: '4', logins: 32, uploads: 22, lastLogin: '2023-10-26T09:00:00Z' },
    { id: '5', logins: 8, uploads: 2, lastLogin: '2023-10-24T18:00:00Z' },
];

export const userRegistrationData = [
  { month: 'January', newUsers: 10 },
  { month: 'February', newUsers: 15 },
  { month: 'March', newUsers: 22 },
  { month: 'April', newUsers: 18 },
  { month: 'May', newUsers: 25 },
  { month: 'June', newUsers: 30 },
];

export const loginFrequencyData = [
  { date: '2023-06-01', logins: 120 },
  { date: '2023-06-02', logins: 150 },
  { date: '2023-06-03', logins: 170 },
  { date: '2023-06-04', logins: 130 },
  { date: '2023-06-05', logins: 160 },
  { date: '2023-06-06', logins: 190 },
  { date: '2023-06-07', logins: 210 },
];
