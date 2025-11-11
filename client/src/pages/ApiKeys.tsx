import { ApiKeyCard } from "@/components/ApiKeyCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

export default function ApiKeys() {
  const [appName, setAppName] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // TODO: Remove mock data - Replace with real API data
  const mockApiKeys = [
    {
      appName: "My Web App",
      apiKey: "pk_live_1234567890abcdefghijklmnopqrstuvwxyz",
      createdAt: "2024-01-15",
      expiresAt: "2025-01-15",
      isActive: true,
    },
    {
      appName: "Mobile Application",
      apiKey: "pk_live_abcdefghij0123456789klmnopqrstuvwxyz",
      createdAt: "2024-02-01",
      expiresAt: "2025-02-01",
      isActive: true,
    },
    {
      appName: "Legacy System",
      apiKey: "pk_live_xyz9876543210abcdefghijklmnopqrstuvw",
      createdAt: "2023-12-01",
      expiresAt: "2024-12-01",
      isActive: false,
    },
  ];

  const handleCreateApiKey = () => {
    console.log("Creating API key for:", appName);
    setIsDialogOpen(false);
    setAppName("");
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">API Keys</h1>
          <p className="text-muted-foreground mt-1">
            Manage your application API keys and authentication
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-apikey">
              <Plus className="mr-2 h-4 w-4" />
              Generate New Key
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="dialog-create-apikey">
            <DialogHeader>
              <DialogTitle>Generate New API Key</DialogTitle>
              <DialogDescription>
                Create a new API key for your application. You'll be able to copy it after creation.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="app-name">Application Name</Label>
                <Input
                  id="app-name"
                  placeholder="My Application"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  data-testid="input-app-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiry">Expiry Date (Optional)</Label>
                <Input
                  id="expiry"
                  type="date"
                  data-testid="input-expiry-date"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                data-testid="button-cancel-create"
              >
                Cancel
              </Button>
              <Button onClick={handleCreateApiKey} data-testid="button-confirm-create">
                Generate Key
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {mockApiKeys.map((apiKey, index) => (
          <ApiKeyCard
            key={index}
            {...apiKey}
            onRevoke={() => console.log("Revoke:", apiKey.appName)}
            onRegenerate={() => console.log("Regenerate:", apiKey.appName)}
          />
        ))}
      </div>
    </div>
  );
}