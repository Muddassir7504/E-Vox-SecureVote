'use client';

import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

type SystemState = {
  systemPaused: boolean;
};

export default function SystemStatus() {
  const [status, setStatus] = useState<SystemState | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/status', { cache: 'no-store' });
        if (res.ok) {
          const systemState: SystemState = await res.json();
          setStatus(systemState);
        } else {
          throw new Error('Failed to fetch status');
        }
      } catch (error) {
        console.error('Failed to fetch system status:', error);
        setStatus({ systemPaused: true }); // Assume paused on error
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, []);

  if (status === null) {
    return <div className="flex items-center text-sm text-muted-foreground"><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Checking...</div>;
  }

  return (
    <div className="flex items-center gap-2">
      <Badge variant={status.systemPaused ? 'destructive' : 'default'}>
        {status.systemPaused ? 'Paused' : 'Active'}
      </Badge>
    </div>
  );
}
