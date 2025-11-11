import { ApiKeyCard } from "../ApiKeyCard";

export default function ApiKeyCardExample() {
  return (
    <div className="p-8 max-w-2xl">
      <ApiKeyCard
        appName="My Web App"
        apiKey="pk_live_1234567890abcdefghijklmnopqrstuvwxyz"
        createdAt="2024-01-15"
        expiresAt="2025-01-15"
        isActive={true}
        onRevoke={() => console.log("Revoke triggered")}
        onRegenerate={() => console.log("Regenerate triggered")}
      />
    </div>
  );
}