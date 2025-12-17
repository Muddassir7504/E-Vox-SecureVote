import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, Lock, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { AppHeader } from '@/components/app-header';

const features = [
  {
    icon: <ShieldCheck className="w-8 h-8 text-primary" />,
    title: 'Admin Validation Desk',
    description: 'Polling officers verify voter identity securely.',
    href: '/admin',
    cta: 'Go to Admin',
  },
  {
    icon: <LayoutDashboard className="w-8 h-8 text-primary" />,
    title: 'Public Live Dashboard',
    description: 'Transparently view real-time voting statistics.',
    href: '/dashboard',
    cta: 'View Dashboard',
  },
  {
    icon: <Lock className="w-8 h-8 text-muted-foreground" />,
    title: 'Accessible Voting Kiosk',
    description: 'The secure and accessible interface for casting votes.',
    href: '/vote',
    cta: 'Go to Kiosk',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none font-headline">
                  E-Vox SecureVote
                </h1>
                <p className="mx-auto max-w-[700px] text-foreground/80 md:text-xl">
                  A secure, accessible, and transparent end-to-end voting system.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full pb-12 md:pb-24 lg:pb-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card
                  key={feature.title}
                  className="flex flex-col transition-transform transform hover:scale-105 hover:shadow-xl"
                >
                  <CardHeader className="flex flex-row items-center gap-4 pb-4">
                    {feature.icon}
                    <div className="grid gap-1">
                      <CardTitle className="font-headline">{feature.title}</CardTitle>
                      <CardDescription>
                        {feature.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-grow flex items-end">
                    <Button asChild className="w-full">
                      <Link href={feature.href}>
                        {feature.cta}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="flex items-center justify-center py-6 w-full shrink-0 border-t">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} E-Vox SecureVote. All rights reserved.
          </p>
      </footer>
    </div>
  );
}
