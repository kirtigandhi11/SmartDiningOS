"use client";

import { Clock, Bell } from "lucide-react";
import { format } from "date-fns";

export function KitchenHeader() {
  const currentTime = format(new Date(), "HH:mm");

  return (
    <header className="bg-gray-800 text-white px-6 py-4 border-b border-gray-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Kitchen Display</h1>
          <div className="flex items-center gap-2 text-gray-300">
            <Clock className="h-4 w-4" />
            <span className="text-sm">{currentTime}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
            <Bell className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

