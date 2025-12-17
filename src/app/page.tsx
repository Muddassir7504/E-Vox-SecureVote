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
    icon: <LayoutDashboard className="w-8 h-8 text-accent" />,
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
      <main className="flex-1 animate-in fade-in-50 duration-500">
        <section className="w-full py-20 md:py-28 lg:py-36">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-4">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none font-headline bg-clip-text text-transparent bg-gradient-to-br from-foreground to-muted-foreground">
                  E-Vox SecureVote
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                  A secure, accessible, and transparent end-to-end voting system.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full pb-12 md:pb-24 lg:pb-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, index) => (
                <Card
                  key={feature.title}
                  className="flex flex-col bg-card/50 backdrop-blur-sm border-border/20 transition-all duration-300 ease-in-out hover:bg-card/70 hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/10"
                  style={{ animationDelay: `${index * 150}ms`}}
                >
                  <CardHeader className="flex flex-row items-center gap-4 pb-4">
                     <div className="p-3 bg-primary/10 rounded-full border-2 border-primary/20">
                        {feature.icon}
                     </div>
                    <div className="grid gap-1">
                      <CardTitle className="font-headline">{feature.title}</CardTitle>
                      <CardDescription>
                        {feature.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-grow flex items-end">
                    <Button asChild className="w-full group transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-primary/30">
                      <Link href={feature.href}>
                        {feature.cta}
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="flex items-center justify-center py-6 w-full shrink-0 border-t border-t-border/20">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} E-Vox SecureVote. All rights reserved.
          </p>
      </footer>
    </div>
  );
}
