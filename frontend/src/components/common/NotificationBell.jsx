import { useState } from "react";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);

  const notifications = [
    { id: 1, text: "New order received" },
    { id: 2, text: "User registered" },
    { id: 3, text: "Low stock alert" },
  ];

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative">
        🔔
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full">
          {notifications.length}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-900 shadow-xl rounded-2xl border p-3 z-50">
          <p className="font-semibold mb-2">Notifications</p>
          {notifications.map((n) => (
            <div key={n.id} className="text-sm py-1 border-b last:border-0">
              {n.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}