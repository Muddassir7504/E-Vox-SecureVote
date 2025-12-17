'use client';

import { useState, useEffect, useRef } from 'react';
import type { LedgerEntry } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SecurityLog() {
  const [log, setLog] = useState<LedgerEntry[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchLog = async () => {
      try {
        const res = await fetch('/api/ledger', { cache: 'no-store' });
        const newLog: LedgerEntry[] = await res.json();
        setLog(newLog.reverse()); // Show newest first
      } catch (error) {
        console.error('Failed to fetch security log:', error);
      }
    };

    fetchLog();
    const interval = setInterval(fetchLog, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <ScrollArea className="h-[400px] w-full rounded-md border border-border/20 p-4 font-code text-xs bg-card/50 backdrop-blur-sm">
      {log.length === 0 ? (
        <div className="flex items-center justify-center h-full text-muted-foreground animate-pulse">
          Awaiting first vote...
        </div>
      ) : (
        log.map((entry, index) => (
          <div key={entry.id} className={cn(
              "flex items-start gap-3 mb-3 animate-in fade-in-50 slide-in-from-bottom-2 duration-500",
              index > 0 && "mt-3"
            )}>
            <ShieldCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-foreground">Secure Vote Verified: Block #{entry.id}</p>
              <p className="text-muted-foreground truncate">HASH: {entry.block_hash}</p>
              <p className="text-muted-foreground">TIME: {new Date(entry.timestamp).toLocaleTimeString()}</p>
            </div>
          </div>
        ))
      )}
      <div ref={scrollAreaRef} />
    </ScrollArea>
  );
}
