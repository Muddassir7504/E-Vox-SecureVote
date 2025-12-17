'use client';

import { useState, useEffect } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { Candidate, VoteCount } from '@/lib/types';

type ChartData = {
  name: string;
  votes: number;
}[];

const chartColors = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export default function LiveChart() {
  const [data, setData] = useState<ChartData>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    const fetchInitialData = async () => {
        try {
            const candidatesRes = await fetch('/api/candidates');
            const clientCandidates: Candidate[] = await candidatesRes.json();
            setCandidates(clientCandidates);
            fetchData(clientCandidates);
        } catch (error) {
            console.error('Failed to fetch candidates:', error);
        }
    };

    const fetchData = async (currentCandidates: Candidate[]) => {
      try {
        const votesRes = await fetch('/api/votes', { cache: 'no-store' });
        
        const votes: VoteCount = await votesRes.json();
        
        const chartData = currentCandidates.map(candidate => ({
          name: candidate.name,
          votes: votes[candidate.id] || 0,
        }));
        setData(chartData);
      } catch (error) {
        console.error('Failed to fetch chart data:', error);
      }
    };
    
    fetchInitialData();

    const interval = setInterval(() => {
        setCandidates(current => {
            fetchData(current);
            return current;
        });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  if (data.length === 0) {
    return <div className="h-[400px] flex items-center justify-center text-muted-foreground">Waiting for votes...</div>;
  }

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.2)" />
          <XAxis 
            dataKey="name" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              background: 'hsl(var(--background) / 0.8)',
              backdropFilter: 'blur(4px)',
              border: '1px solid hsl(var(--border) / 0.2)',
              borderRadius: 'var(--radius)',
              color: 'hsl(var(--foreground))',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
            cursor={{ fill: 'hsl(var(--accent) / 0.1)' }}
          />
          <Bar dataKey="votes" radius={[4, 4, 0, 0]} animationDuration={1500}>
            {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
