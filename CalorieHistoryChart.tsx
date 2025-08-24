
'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { DailyRecord } from '@/context/AuthContext';
import { format, subDays, eachDayOfInterval, startOfDay } from 'date-fns';

interface CalorieHistoryChartProps {
    records: DailyRecord[];
}

export function CalorieHistoryChart({ records }: CalorieHistoryChartProps) {
  const today = startOfDay(new Date());
  const last5Days = eachDayOfInterval({
    start: subDays(today, 4),
    end: today,
  });

  const chartData = last5Days.map(day => {
    const dateString = format(day, 'yyyy-MM-dd');
    const record = records.find(r => r.date === dateString);
    return {
      date: format(day, 'MMM d'),
      calories: record?.calories || 0,
    };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calorie Intake - Last 5 Days</CardTitle>
        <CardDescription>Your daily calorie consumption over the past five days.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={{
          calories: {
            label: 'Calories',
            color: 'hsl(var(--primary))',
          }
        }} className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid vertical={false} />
              <XAxis 
                dataKey="date" 
                tickLine={false} 
                tickMargin={10} 
                axisLine={false} 
              />
              <YAxis 
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <Tooltip 
                cursor={false}
                content={<ChartTooltipContent 
                    labelKey="calories"
                    indicator="dot"
                />}
              />
              <Bar 
                dataKey="calories" 
                fill="var(--color-calories)" 
                radius={8}
                barSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
