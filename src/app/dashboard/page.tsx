import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import LiveChart from './components/live-chart';
import SecurityLog from './components/security-log';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="container mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold font-headline">Live Dashboard</h1>
            <p className="text-muted-foreground">Real-time voting data and security log.</p>
          </div>

          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Card className="h-full shadow-lg">
                <CardHeader>
                  <CardTitle>Live Vote Count</CardTitle>
                  <CardDescription>Total votes cast for each candidate.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Suspense fallback={<div className="h-[400px] flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
                    <LiveChart />
                  </Suspense>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-2">
              <Card className="h-full shadow-lg">
                <CardHeader>
                  <CardTitle>Security Log</CardTitle>
                  <CardDescription>Simulated blockchain ledger of verified votes.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Suspense fallback={<div className="h-[400px] flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
                    <SecurityLog />
                  </Suspense>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
