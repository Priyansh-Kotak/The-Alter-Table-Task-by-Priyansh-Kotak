import { MetricCard } from "@/components/MetricCard";
import { EventsTable } from "@/components/EventsTable";
import { Activity, Users, Smartphone, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Dashboard() {
  // TODO: Remove mock data - Replace with real API data
  const mockEvents = [
    {
      id: "1",
      event: "login_form_cta_click",
      url: "https://example.com/login",
      device: "mobile",
      timestamp: "2024-02-20T12:34:56Z",
      userId: "user123",
    },
    {
      id: "2",
      event: "page_view",
      url: "https://example.com/dashboard",
      device: "desktop",
      timestamp: "2024-02-20T12:35:10Z",
      userId: "user456",
    },
    {
      id: "3",
      event: "button_click",
      url: "https://example.com/pricing",
      device: "tablet",
      timestamp: "2024-02-20T12:36:22Z",
      userId: "user789",
    },
    {
      id: "4",
      event: "form_submit",
      url: "https://example.com/contact",
      device: "desktop",
      timestamp: "2024-02-20T12:37:15Z",
    },
    {
      id: "5",
      event: "video_play",
      url: "https://example.com/demo",
      device: "mobile",
      timestamp: "2024-02-20T12:38:42Z",
      userId: "user101",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics Overview</h1>
          <p className="text-muted-foreground mt-1">
            Monitor your application events in real-time
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select defaultValue="7d">
            <SelectTrigger className="w-40" data-testid="select-time-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 hours</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button data-testid="button-export-data">Export Data</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Events"
          value="1,234,567"
          icon={Activity}
          trend={{ value: "12.5% from last month", isPositive: true }}
        />
        <MetricCard
          title="Unique Users"
          value="45,678"
          icon={Users}
          trend={{ value: "8.2% from last month", isPositive: true }}
        />
        <MetricCard
          title="Active Apps"
          value="12"
          icon={Zap}
        />
        <MetricCard
          title="API Requests"
          value="892,345"
          icon={Smartphone}
          trend={{ value: "3.1% from last month", isPositive: false }}
        />
      </div>

      <Tabs defaultValue="events" className="space-y-4">
        <TabsList data-testid="tabs-analytics">
          <TabsTrigger value="events" data-testid="tab-events">Events</TabsTrigger>
          <TabsTrigger value="devices" data-testid="tab-devices">Devices</TabsTrigger>
          <TabsTrigger value="locations" data-testid="tab-locations">Locations</TabsTrigger>
        </TabsList>
        <TabsContent value="events" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Recent Events</h2>
              <Button variant="outline" size="sm" data-testid="button-refresh-events">
                Refresh
              </Button>
            </div>
            <EventsTable events={mockEvents} />
          </Card>
        </TabsContent>
        <TabsContent value="devices" className="space-y-4">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Device Distribution</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Mobile</span>
                <span className="text-sm text-muted-foreground">54.2%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: "54.2%" }}></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Desktop</span>
                <span className="text-sm text-muted-foreground">35.8%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-chart-2" style={{ width: "35.8%" }}></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Tablet</span>
                <span className="text-sm text-muted-foreground">10.0%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-chart-3" style={{ width: "10%" }}></div>
              </div>
            </div>
          </Card>
        </TabsContent>
        <TabsContent value="locations" className="space-y-4">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Top Locations</h2>
            <div className="space-y-4">
              {["United States", "United Kingdom", "Canada", "Germany", "Australia"].map((country, index) => (
                <div key={country} className="flex items-center justify-between">
                  <span className="text-sm font-medium">{country}</span>
                  <span className="text-sm text-muted-foreground">
                    {(25 - index * 4).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}