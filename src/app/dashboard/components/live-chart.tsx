'use client';

import { useState, useEffect } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { Candidate, VoteCount } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { getClientCandidates } from '@/lib/data';

type ChartData = {
  name: string;
  votes: number;
}[];

export default function LiveChart() {
  const [data, setData] = useState<ChartData>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    // Candidates data can be fetched once on the client as it's static
    const clientCandidates = getClientCandidates();
    setCandidates(clientCandidates);

    const fetchData = async () => {
      try {
        const votesRes = await fetch('/api/votes', { cache: 'no-store' });
        
        const votes: VoteCount = await votesRes.json();
        
        const chartData = clientCandidates.map(candidate => ({
          name: candidate.name,
          votes: votes[candidate.id] || 0,
        }));
        setData(chartData);
      } catch (error) {
        console.error('Failed to fetch chart data:', error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, []);

  if (data.length === 0) {
    return <div className="h-[400px] flex items-center justify-center text-muted-foreground">Waiting for votes...</div>;
  }

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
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
              background: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 'var(--radius)',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))' }}
            cursor={{ fill: 'hsl(var(--accent) / 0.2)' }}
          />
          <Bar dataKey="votes" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
