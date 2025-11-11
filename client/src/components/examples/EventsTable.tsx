import { EventsTable } from "../EventsTable";

export default function EventsTableExample() {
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
    },
  ];

  return (
    <div className="p-8">
      <EventsTable events={mockEvents} />
    </div>
  );
}