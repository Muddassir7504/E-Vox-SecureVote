import { AppHeader } from '@/components/app-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import VerificationForm from './components/verification-form';
import { ShieldCheck } from 'lucide-react';

export default function AdminPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <ShieldCheck className="w-12 h-12 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline">Validation Desk</CardTitle>
            <CardDescription>
              Enter the voter's Aadhaar number to verify eligibility and unlock the voting kiosk.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <VerificationForm />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
