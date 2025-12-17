'use client';

import { useState, useEffect, useRef } from 'react';
import type { LedgerEntry } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShieldCheck } from 'lucide-react';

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
    <ScrollArea className="h-[400px] w-full rounded-md border p-4 font-code text-xs">
      {log.length === 0 ? (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          Awaiting first vote...
        </div>
      ) : (
        log.map((entry) => (
          <div key={entry.id} className="flex items-start gap-3 mb-3 animate-in fade-in-50">
            <ShieldCheck className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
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
