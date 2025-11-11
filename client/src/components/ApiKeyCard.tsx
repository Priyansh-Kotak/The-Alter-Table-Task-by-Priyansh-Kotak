import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, RefreshCw, Trash2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ApiKeyCardProps {
  appName: string;
  apiKey: string;
  createdAt: string;
  expiresAt?: string;
  isActive: boolean;
  onRevoke?: () => void;
  onRegenerate?: () => void;
}

export function ApiKeyCard({
  appName,
  apiKey,
  createdAt,
  expiresAt,
  isActive,
  onRevoke,
  onRegenerate,
}: ApiKeyCardProps) {
  const [showKey, setShowKey] = useState(false);
  const { toast } = useToast();

  const maskKey = (key: string) => {
    return `${key.substring(0, 8)}${'•'.repeat(24)}${key.substring(key.length - 4)}`;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(apiKey);
    toast({
      title: "API Key Copied",
      description: "The API key has been copied to your clipboard.",
    });
  };

  return (
    <Card className="p-6" data-testid={`card-apikey-${appName.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-semibold" data-testid={`text-app-name-${appName.toLowerCase().replace(/\s+/g, '-')}`}>
              {appName}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Created: {new Date(createdAt).toLocaleDateString()}
            </p>
            {expiresAt && (
              <p className="text-sm text-muted-foreground">
                Expires: {new Date(expiresAt).toLocaleDateString()}
              </p>
            )}
          </div>
          <Badge variant={isActive ? "default" : "secondary"} data-testid={`badge-status-${appName.toLowerCase().replace(/\s+/g, '-')}`}>
            {isActive ? "Active" : "Revoked"}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <code className="flex-1 p-3 bg-muted rounded-lg text-sm font-mono overflow-x-auto" data-testid={`text-apikey-${appName.toLowerCase().replace(/\s+/g, '-')}`}>
            {showKey ? apiKey : maskKey(apiKey)}
          </code>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowKey(!showKey)}
            data-testid={`button-toggle-visibility-${appName.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={copyToClipboard}
            disabled={!isActive}
            data-testid={`button-copy-${appName.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onRegenerate}
            disabled={!isActive}
            data-testid={`button-regenerate-${appName.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Regenerate
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onRevoke}
            disabled={!isActive}
            data-testid={`button-revoke-${appName.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Revoke
          </Button>
        </div>
      </div>
    </Card>
  );
}