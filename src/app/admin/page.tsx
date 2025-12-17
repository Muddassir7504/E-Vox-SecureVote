
import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import VerificationForm from './components/verification-form';
import LiveChart from '@/app/dashboard/components/live-chart';
import SystemStatus from '@/app/dashboard/components/system-status';
import { getVoteCounts, getVoters } from '@/lib/data.tsx';
import { Suspense } from 'react';
import { Loader2, Users, Vote } from 'lucide-react';


export default async function AdminPage() {
  const voteCounts = await getVoteCounts();
  const voters = await getVoters();
  const totalVotes = Object.values(voteCounts).reduce((acc, count) => acc + count, 0);
  const totalVerified = voters.length;

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <div className="container mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
            <p className="text-muted-foreground">Oversee and manage the election process.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Votes Cast</CardTitle>
                <Vote className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalVotes}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Verified Voters</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalVerified}</div>
              </CardContent>
            </Card>
            <Card>
               <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">System Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 className="w-6 h-6 animate-spin"/></div>}>
                  <SystemStatus />
                </Suspense>
              </CardContent>
            </Card>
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
              <VerificationForm />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
