import { createFileRoute } from "@tanstack/react-router";
import { requireAdminRoute } from "@/lib/admin-guard";
import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { deleteInboxItem, readInbox, updateInboxStatus, type InboxItem } from "@/lib/inbox";

export const Route = createFileRoute("/admin/inbox")({
  beforeLoad: () => requireAdminRoute("/admin/inbox"),
  head: () => ({ meta: [{ title: "Admin inbox | IQmath Technologies" }] }),
  component: AdminInbox,
});

function AdminInbox() {
  const [items, setItems] = useState<InboxItem[]>([]);

  useEffect(() => {
    setItems(readInbox());
  }, []);

  return (
    <AdminShell title="Inbox">
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No contact, support, registration or application forms yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase text-primary">{item.kind}</p>
              <p className="mt-1 font-semibold text-navy">{item.title}</p>
              <p className="text-sm text-muted-foreground">
                {item.name} · {item.email} · {item.status}
              </p>
              <p className="mt-2 text-sm">{item.body}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    updateInboxStatus(item.id, "reviewed");
                    setItems(readInbox());
                  }}
                >
                  Mark reviewed
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    updateInboxStatus(item.id, "closed");
                    setItems(readInbox());
                  }}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    deleteInboxItem(item.id);
                    setItems(readInbox());
                  }}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
