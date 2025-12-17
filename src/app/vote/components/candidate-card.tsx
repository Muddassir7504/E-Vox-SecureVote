'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Candidate } from '@/lib/types';
import { cn } from '@/lib/utils';

interface CandidateCardProps {
  candidate: Candidate;
  onVote: (candidateId: string) => void;
}

const LONG_PRESS_DURATION = 2000; // 2 seconds

export default function CandidateCard({ candidate, onVote }: CandidateCardProps) {
  const [isPressing, setIsPressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timer | null>(null);

  const startPress = () => {
    setIsPressing(true);
    setProgress(0);

    const startTime = Date.now();
    
    progressIntervalRef.current = setInterval(() => {
        const elapsedTime = Date.now() - startTime;
        const newProgress = Math.min(100, (elapsedTime / LONG_PRESS_DURATION) * 100);
        setProgress(newProgress);
    }, 50);

    timerRef.current = setTimeout(() => {
      handleVote();
    }, LONG_PRESS_DURATION);
  };

  const cancelPress = () => {
    setIsPressing(false);
    setProgress(0);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
    }
  };

  const handleVote = () => {
    if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
    }
    setProgress(100);
    onVote(candidate.id);
    // The parent component will handle navigation/state change
  };

  const PartySymbol = candidate.partySymbol;

  return (
    <Card
      className={cn(
        'w-full max-w-sm mx-auto overflow-hidden shadow-lg transition-all transform duration-300 cursor-pointer',
        'hover:shadow-2xl hover:-translate-y-2',
        isPressing ? 'scale-105 ring-4 ring-accent' : 'scale-100'
      )}
      onMouseDown={startPress}
      onMouseUp={cancelPress}
      onMouseLeave={cancelPress}
      onTouchStart={startPress}
      onTouchEnd={cancelPress}
    >
      <CardContent className="p-0 relative">
        <Image 
          src={candidate.photoUrl}
          alt={`Photo of ${candidate.name}`}
          width={400}
          height={400}
          className="w-full h-auto object-cover aspect-square"
          data-ai-hint={candidate.photoHint}
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-6 text-white">
            <h2 className="text-3xl font-bold font-headline">{candidate.name}</h2>
            <div className="flex items-center gap-3 mt-2">
                <PartySymbol className="w-8 h-8"/>
                <p className="text-lg font-medium">{candidate.party}</p>
            </div>
        </div>
        {isPressing && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4">
                <Progress value={progress} className="w-full h-3 bg-white/30" />
            </div>
        )}
      </CardContent>
    </Card>
  );
}
