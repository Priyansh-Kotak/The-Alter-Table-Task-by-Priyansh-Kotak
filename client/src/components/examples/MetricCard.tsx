import { MetricCard } from "../MetricCard";
import { Activity } from "lucide-react";

export default function MetricCardExample() {
  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <MetricCard
        title="Total Events"
        value="1,234,567"
        icon={Activity}
        trend={{ value: "12.5% from last month", isPositive: true }}
      />
      <MetricCard
        title="Unique Users"
        value="45,678"
        icon={Activity}
        trend={{ value: "8.2% from last month", isPositive: true }}
      />
    </div>
  );
}