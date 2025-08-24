'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { userRegistrationData, loginFrequencyData } from '@/lib/mock-data';

export function AnalyticsCharts() {
  return (
    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>New User Registrations</CardTitle>
          <CardDescription>Monthly new user sign-ups.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{
            newUsers: {
              label: 'New Users',
              color: 'hsl(var(--primary))',
            }
          }} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userRegistrationData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="newUsers" fill="var(--color-newUsers)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Login Frequency</CardTitle>
          <CardDescription>Daily user logins over the last week.</CardDescription>
        </CardHeader>
        <CardContent>
           <ChartContainer config={{
            logins: {
              label: 'Logins',
              color: 'hsl(var(--accent))',
            }
          }} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={loginFrequencyData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { day: 'numeric', month: 'short'})} tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="logins" fill="var(--color-logins)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
