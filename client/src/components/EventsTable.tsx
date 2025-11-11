import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface Event {
  id: string;
  event: string;
  url: string;
  device: string;
  timestamp: string;
  userId?: string;
}

interface EventsTableProps {
  events: Event[];
}

export function EventsTable({ events }: EventsTableProps) {
  const getDeviceBadgeVariant = (device: string) => {
    if (device === "mobile") return "default";
    if (device === "desktop") return "secondary";
    return "outline";
  };

  return (
    <div className="border rounded-lg" data-testid="table-events">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Event Name</TableHead>
            <TableHead>URL</TableHead>
            <TableHead>Device</TableHead>
            <TableHead>User ID</TableHead>
            <TableHead className="text-right">Timestamp</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id} data-testid={`row-event-${event.id}`}>
              <TableCell className="font-medium" data-testid={`text-event-name-${event.id}`}>
                {event.event}
              </TableCell>
              <TableCell className="font-mono text-sm text-muted-foreground max-w-xs truncate">
                {event.url}
              </TableCell>
              <TableCell>
                <Badge variant={getDeviceBadgeVariant(event.device)} data-testid={`badge-device-${event.id}`}>
                  {event.device}
                </Badge>
              </TableCell>
              <TableCell className="font-mono text-sm">
                {event.userId || "-"}
              </TableCell>
              <TableCell className="text-right font-mono text-sm">
                {new Date(event.timestamp).toLocaleString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}