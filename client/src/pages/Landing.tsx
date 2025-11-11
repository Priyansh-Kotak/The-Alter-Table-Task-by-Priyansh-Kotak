import { Hero } from "@/components/Hero";
import { CodeExample } from "@/components/CodeExample";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BarChart3, Github } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="border-b sticky top-0 bg-background/80 backdrop-blur-sm z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">EventFlow</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover-elevate px-3 py-2 rounded-md">
              Features
            </a>
            <a href="#docs" className="text-sm font-medium hover-elevate px-3 py-2 rounded-md">
              Documentation
            </a>
            <a href="#pricing" className="text-sm font-medium hover-elevate px-3 py-2 rounded-md">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" data-testid="button-sign-in">
              Sign In
            </Button>
            <Button data-testid="button-get-started-header">
              Get Started
            </Button>
          </div>
        </div>
      </header>

      <main>
        <Hero />
        <CodeExample />
        
        <div className="py-24">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of developers tracking millions of events every day.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button size="lg" data-testid="button-start-free-trial">
                Start Free Trial
              </Button>
              <Button variant="outline" size="lg" data-testid="button-view-github">
                <Github className="mr-2 h-5 w-5" />
                View on GitHub
              </Button>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover-elevate inline-block">Features</a></li>
                <li><a href="#" className="hover-elevate inline-block">Pricing</a></li>
                <li><a href="#" className="hover-elevate inline-block">Documentation</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover-elevate inline-block">API Reference</a></li>
                <li><a href="#" className="hover-elevate inline-block">Guides</a></li>
                <li><a href="#" className="hover-elevate inline-block">Examples</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover-elevate inline-block">About</a></li>
                <li><a href="#" className="hover-elevate inline-block">Blog</a></li>
                <li><a href="#" className="hover-elevate inline-block">Careers</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover-elevate inline-block">Privacy</a></li>
                <li><a href="#" className="hover-elevate inline-block">Terms</a></li>
                <li><a href="#" className="hover-elevate inline-block">Security</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-12 pt-8 text-center text-sm text-muted-foreground">
            © 2024 EventFlow. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}