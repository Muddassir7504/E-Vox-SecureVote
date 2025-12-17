import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { AppProvider } from '@/context/app-provider';
import { DM_Sans, Fira_Code, Inter } from 'next/font/google';

const fontBody = Inter({
  subsets: ['latin'],
  variable: '--font-body',
});

const fontHeadline = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-headline',
});

const fontCode = Fira_Code({
  subsets: ['latin'],
  variable: '--font-code',
});


export const metadata: Metadata = {
  title: 'E-Vox SecureVote',
  description: 'An End-to-End Secure Accessible Voting System.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body 
        className={cn(
          'font-body antialiased min-h-screen flex flex-col', 
          fontBody.variable,
          fontHeadline.variable,
          fontCode.variable
        )}
      >
        <AppProvider>
          <div className="flex-grow">{children}</div>
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
