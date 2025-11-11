import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CodeExample() {
  const { toast } = useToast();
  
  const codeExample = `// Install the SDK
npm install @eventflow/sdk

// Initialize with your API key
import EventFlow from '@eventflow/sdk';

const analytics = new EventFlow({
  apiKey: 'YOUR_API_KEY'
});

// Track any event
analytics.track('login_form_cta_click', {
  url: window.location.href,
  referrer: document.referrer,
  device: 'mobile',
  metadata: {
    browser: 'Chrome',
    os: 'Android'
  }
});`;

  const copyCode = () => {
    navigator.clipboard.writeText(codeExample);
    toast({
      title: "Code Copied",
      description: "The code example has been copied to your clipboard.",
    });
  };

  return (
    <div className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Simple Integration</h2>
            <p className="text-lg text-muted-foreground mb-6">
              Get started in minutes with our developer-friendly SDK. Just install, initialize with your API key, and start tracking events.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-primary"></div>
                </div>
                <div>
                  <p className="font-medium">Auto-capture device details</p>
                  <p className="text-sm text-muted-foreground">Browser, OS, screen size, and more</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-primary"></div>
                </div>
                <div>
                  <p className="font-medium">Custom event metadata</p>
                  <p className="text-sm text-muted-foreground">Add any data you need to track</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-primary"></div>
                </div>
                <div>
                  <p className="font-medium">Works everywhere</p>
                  <p className="text-sm text-muted-foreground">Web, mobile, React Native, and more</p>
                </div>
              </li>
            </ul>
          </div>

          <Card className="p-6 relative">
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4"
              onClick={copyCode}
              data-testid="button-copy-code"
            >
              <Copy className="h-4 w-4" />
            </Button>
            <pre className="text-sm font-mono overflow-x-auto">
              <code className="text-foreground">{codeExample}</code>
            </pre>
          </Card>
        </div>
      </div>
    </div>
  );
}