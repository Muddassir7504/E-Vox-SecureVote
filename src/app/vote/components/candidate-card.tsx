
'use client';

import { useState, useRef, useMemo } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Candidate } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Check, Circle, Square, Triangle, Diamond, LucideProps } from 'lucide-react';
import type { FC } from 'react';

interface CandidateCardProps {
  candidate: Candidate;
  onVote: (candidateId: string) => void;
}

const LONG_PRESS_DURATION = 1500; // 1.5 seconds

const symbolMap: { [key: string]: FC<LucideProps> } = {
    Circle,
    Square,
    Triangle,
    Diamond,
};
type SymbolName = keyof typeof symbolMap;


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
  };

  const PartySymbol = useMemo(() => {
    return symbolMap[candidate.partySymbol as SymbolName] || Circle;
  }, [candidate.partySymbol]);

  return (
    <Card
      className={cn(
        'w-full max-w-sm mx-auto overflow-hidden shadow-lg transition-all transform duration-300 ease-in-out cursor-pointer group',
        'border-border/20 bg-card/50 backdrop-blur-sm',
        'hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2',
        isPressing ? 'scale-105 ring-4 ring-accent ring-offset-4 ring-offset-background' : 'scale-100'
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
          className="w-full h-auto object-cover aspect-square transition-all duration-300 group-hover:scale-110"
          data-ai-hint={candidate.photoHint}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <h2 className="text-3xl font-bold font-headline">{candidate.name}</h2>
            <div className="flex items-center gap-3 mt-2">
                <PartySymbol className="w-8 h-8 text-accent"/>
                <p className="text-lg font-medium">{candidate.party}</p>
            </div>
        </div>
        {(isPressing || progress === 100) && (
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 flex-col gap-4 animate-in fade-in-25 duration-300">
                {progress === 100 ? (
                    <div className="w-24 h-24 bg-accent/80 rounded-full flex items-center justify-center animate-in zoom-in-50 duration-500">
                        <Check className="w-16 h-16 text-accent-foreground" />
                    </div>
                ) : (
                    <Progress value={progress} className="w-full h-3 bg-white/20" indicatorClassName="bg-accent" />
                )}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
