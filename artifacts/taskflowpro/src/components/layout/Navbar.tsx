import { Link } from "wouter";
import { Show, useClerk } from "@clerk/react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { signOut } = useClerk();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4 md:px-8 mx-auto">
        <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <img src={`${basePath}/logo.svg`} alt="TaskFlowPro Logo" className="h-8 w-8" />
          <span className="font-bold tracking-tight">TaskFlowPro</span>
        </Link>
        
        <nav className="flex items-center gap-4">
          <Show when="signed-out">
            <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
              Log In
            </Link>
            <Button asChild variant="default" size="sm" className="h-9">
              <Link href="/sign-up">Get Started Free</Link>
            </Button>
          </Show>
          <Show when="signed-in">
            <Button asChild variant="ghost" size="sm" className="h-9 hidden sm:flex">
              <Link href="/app">Dashboard</Link>
            </Button>
            <Button variant="outline" size="sm" className="h-9" onClick={() => signOut()}>
              Sign Out
            </Button>
          </Show>
        </nav>
      </div>
    </header>
  );
}
