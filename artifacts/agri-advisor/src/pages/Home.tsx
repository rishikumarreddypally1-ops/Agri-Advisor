import React from 'react';
import { Link } from 'wouter';
import { Sprout, ShieldCheck, Zap, LineChart, Leaf, ChevronRight, Sun, Droplets, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

export default function Home() {
  const { user, isLoading } = useAuth();

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <span className="font-serif font-bold text-xl text-primary">AgriAdvisor</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">How it works</a>
            <Link href="/crops" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Crop Library</Link>
          </nav>

          <div className="flex items-center gap-4">
            {!isLoading && (
              user ? (
                <Link href="/dashboard">
                  <Button className="font-medium">Go to Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" className="hidden sm:flex font-medium">Log in</Button>
                  </Link>
                  <Link href="/register">
                    <Button className="font-medium">Get Started</Button>
                  </Link>
                </>
              )
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 md:pt-32 md:pb-40 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
          
          <div className="container mx-auto px-4 flex flex-col items-center text-center">
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary mb-8">
              <Sprout className="w-4 h-4 mr-2" />
              Your 24/7 AI Agronomist
            </div>
            
            <h1 className="max-w-4xl font-serif text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6">
              Expert crop advisory, <br className="hidden md:block"/>
              <span className="text-primary">powered by intelligence.</span>
            </h1>
            
            <p className="max-w-2xl text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
              AgriAdvisor combines advanced AI with agricultural science to provide instant diagnosis, treatment plans, and optimized farm management guidance.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href={user ? "/dashboard" : "/register"}>
                <Button size="lg" className="w-full sm:w-auto text-base h-12 px-8">
                  {user ? "Open Dashboard" : "Start for Free"}
                  <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/crops">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-base h-12 px-8 border-primary/20 hover:bg-primary/5 text-primary">
                  Explore Crop Library
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-card border-y border-border/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">Professional-grade insights</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Everything you need to make confident, data-driven decisions for your farm.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-background p-8 rounded-2xl border border-border shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-6">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">Instant Diagnosis</h3>
                <p className="text-muted-foreground leading-relaxed">Submit field observations and get accurate disease or pest identification within seconds, graded by severity.</p>
              </div>

              <div className="bg-background p-8 rounded-2xl border border-border shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-accent/20 text-accent-foreground flex items-center justify-center mb-6">
                  <LineChart className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">Actionable Treatment</h3>
                <p className="text-muted-foreground leading-relaxed">Receive clear immediate, short-term, and long-term action plans tailored to your specific crop variety and growth stage.</p>
              </div>

              <div className="bg-background p-8 rounded-2xl border border-border shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center mb-6">
                  <Map className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-3">Farm Context</h3>
                <p className="text-muted-foreground leading-relaxed">Advisories adapt to your soil type, irrigation methods, and recent weather patterns for highly localized recommendations.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Crop Categories Preview */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4 text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-16">Supporting over 50+ commercial crops</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <div className="aspect-square rounded-2xl border border-border bg-card flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-colors group cursor-pointer">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Leaf className="w-8 h-8 text-primary" />
                </div>
                <span className="font-medium">Cereals & Grains</span>
              </div>
              <div className="aspect-square rounded-2xl border border-border bg-card flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-colors group cursor-pointer">
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Sun className="w-8 h-8 text-accent-foreground" />
                </div>
                <span className="font-medium">Vegetables</span>
              </div>
              <div className="aspect-square rounded-2xl border border-border bg-card flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-colors group cursor-pointer">
                <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Droplets className="w-8 h-8 text-blue-600" />
                </div>
                <span className="font-medium">Fruits</span>
              </div>
              <div className="aspect-square rounded-2xl border border-border bg-card flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-colors group cursor-pointer">
                <div className="w-16 h-16 rounded-full bg-amber-700/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Sprout className="w-8 h-8 text-amber-700" />
                </div>
                <span className="font-medium">Cash Crops</span>
              </div>
            </div>
            
            <div className="mt-12">
              <Link href="/crops">
                <Button variant="link" className="text-primary font-medium text-base">
                  View Full Crop Library <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-primary" />
            <span className="font-serif font-bold text-lg text-foreground">AgriAdvisor</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} AgriAdvisor. Empowering sustainable agriculture.
          </p>
        </div>
      </footer>
    </div>
  );
}
