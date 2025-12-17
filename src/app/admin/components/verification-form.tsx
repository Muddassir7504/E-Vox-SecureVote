'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { verifyAadhaarAction } from '@/lib/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck } from 'lucide-react';

const formSchema = z.object({
  aadhaar: z.string().refine((val) => /^\d{12}$/.test(val), {
    message: 'Aadhaar number must be exactly 12 digits.',
  }),
});

type FormValues = z.infer<typeof formSchema>;

type AlertState = {
  type: 'success' | 'error';
  message: string;
} | null;

export default function VerificationForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alertState, setAlertState] = useState<AlertState>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      aadhaar: '',
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsSubmitting(true);
    setAlertState(null);
    try {
      const result = await verifyAadhaarAction(data.aadhaar);
      if (result.success && result.unlockToken && result.voterToken) {
        setAlertState({ type: 'success', message: result.message });
        setTimeout(() => {
          router.push(`/vote?unlock_token=${result.unlockToken}&voter_token=${result.voterToken}`);
        }, 1500);
      } else {
        setAlertState({ type: 'error', message: result.message });
        form.setError('aadhaar', { type: 'manual', message: 'Verification failed.' });
      }
    } catch (error) {
      setAlertState({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <ShieldCheck className="w-8 h-8 text-primary" />
          <div>
            <CardTitle className="text-xl font-headline">Validation Desk</CardTitle>
            <CardDescription>
              Verify voter eligibility to unlock a kiosk.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {alertState && (
          <Alert variant={alertState.type === 'error' ? 'destructive' : 'default'}>
            {alertState.type === 'success' ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            <AlertTitle>
              {alertState.type === 'success' ? 'Verification Successful' : 'Verification Failed'}
            </AlertTitle>
            <AlertDescription>{alertState.message}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="aadhaar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Aadhaar Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter 12-digit Aadhaar number"
                      {...field}
                      type="text"
                      pattern="\d{12}"
                      maxLength={12}
                      autoComplete="off"
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...
                </>
              ) : (
                'Verify & Unlock Kiosk'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
