import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Zap, Shield } from "lucide-react";

export function Hero() {
  return (
    <div className="relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 py-24 md:py-32">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-8">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Processing 1M+ events daily • 99.9% uptime</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Track Every Event,
            <br />
            <span className="text-primary">Understand Every User</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Powerful analytics API for web and mobile apps. Developer-friendly integration with real-time insights, Redis caching, and unlimited custom events.
          </p>
          
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button size="lg" data-testid="button-get-started">
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button variant="outline" size="lg" data-testid="button-view-docs">
              View Documentation
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="inline-flex p-3 bg-primary/10 rounded-lg mb-4">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Real-time Analytics</h3>
              <p className="text-sm text-muted-foreground">
                Monitor events as they happen with live dashboards and instant insights
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex p-3 bg-primary/10 rounded-lg mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Lightning Fast</h3>
              <p className="text-sm text-muted-foreground">
                Redis caching ensures your analytics queries return in milliseconds
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex p-3 bg-primary/10 rounded-lg mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Enterprise Security</h3>
              <p className="text-sm text-muted-foreground">
                API key management, rate limiting, and Google OAuth built-in
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}