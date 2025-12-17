import Link from 'next/link';
import { Button } from './ui/button';
import { Vote } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AppHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Vote className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block font-headline">
              E-Vox SecureVote
            </span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link
              href="/admin"
              className="transition-colors hover:text-foreground text-muted-foreground"
            >
              Admin
            </Link>
            <Link
              href="/dashboard"
              className="transition-colors hover:text-foreground text-muted-foreground"
            >
              Dashboard
            </Link>
            <Link
              href="/vote"
              className="transition-colors hover:text-foreground text-muted-foreground"
            >
              Kiosk
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
