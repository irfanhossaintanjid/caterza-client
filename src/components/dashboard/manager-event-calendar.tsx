"use client";

import { ChevronLeft, ChevronRight } from "lucide-react/dist/cjs/lucide-react.js";
import { useMemo, useState } from "react";
import type { ManagerBooking } from "@/lib/manager-dashboard-api";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function statusClass(status: string) {
  if (status === "completed") return "border-[#b9e6d7] bg-[#e9faf3] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  if (status === "confirmed") return "border-[#b9e6d7] bg-[#effaf6] text-[#267267] dark:border-[#2d665c] dark:bg-[#164c46] dark:text-[#9de5cc]";
  return "border-[#f0dfb9] bg-[#fff8e9] text-[#a4772b] dark:border-[#755b2b] dark:bg-[#493c20] dark:text-[#f2ce7d]";
}

export default function ManagerEventCalendar({ events, onSelect }: { events: ManagerBooking[]; onSelect: (event: ManagerBooking) => void }) {
  const initial = useMemo(() => {
    const datedEvent = events.map((event) => event.eventDate).filter(Boolean).map((value) => new Date(value as string)).find((date) => !Number.isNaN(date.getTime()));
    return datedEvent
      ? new Date(Date.UTC(datedEvent.getUTCFullYear(), datedEvent.getUTCMonth(), 1))
      : new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));
  }, [events]);
  const [month, setMonth] = useState(initial);
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((firstDay + daysInMonth) / 7) * 7 }, (_, index) => index - firstDay + 1);
  const monthLabel = month.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  function moveMonth(delta: number) {
    setMonth(new Date(Date.UTC(year, monthIndex + delta, 1)));
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#dce8e3] bg-white shadow-[0_8px_24px_rgba(20,91,89,.05)] dark:border-[#285951] dark:bg-[#103b37]" aria-label="Event calendar">
      <div className="flex items-center justify-between border-b border-[#e7efec] px-4 py-3 dark:border-[#285951]">
        <div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[#0d766a] dark:text-[#62c6a5]">Event calendar</p><h3 className="mt-1 text-sm font-bold">{monthLabel}</h3></div>
        <div className="flex gap-2"><button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month" className="grid size-8 place-items-center rounded-lg border border-[#dce8e3] text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]"><ChevronLeft size={14} /></button><button type="button" onClick={() => moveMonth(1)} aria-label="Next month" className="grid size-8 place-items-center rounded-lg border border-[#dce8e3] text-[#526d67] dark:border-[#31544b] dark:text-[#b8d0c7]"><ChevronRight size={14} /></button></div>
      </div>
      <div className="grid grid-cols-7 border-b border-[#edf3f1] bg-[#f8fcfb] dark:border-[#285951] dark:bg-[#0d3935]">{weekDays.map((day) => <div key={day} className="px-2 py-2 text-center text-[8px] font-bold uppercase tracking-[.08em] text-[#78918c]">{day}</div>)}</div>
      <div className="grid grid-cols-7">
        {cells.map((day, index) => {
          const inMonth = day >= 1 && day <= daysInMonth;
          const key = inMonth ? `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}` : "";
          const dayEvents = inMonth ? events.filter((event) => dateKey(event.eventDate) === key) : [];
          return <div key={`${key}-${index}`} className={`min-h-24 border-b border-r border-[#edf3f1] p-1.5 dark:border-[#285951] ${inMonth ? "bg-white dark:bg-[#103b37]" : "bg-[#f8fcfb] dark:bg-[#0d3935]"}`}>{inMonth && <><span className={`text-[9px] font-bold ${dayEvents.length ? "text-[#0d766a] dark:text-[#62c6a5]" : "text-[#78918c]"}`}>{day}</span><div className="mt-1 space-y-1">{dayEvents.slice(0, 3).map((event) => <button type="button" key={event._id} onClick={() => onSelect(event)} className={`block w-full truncate rounded-md border px-1.5 py-1 text-left text-[7px] font-bold ${statusClass(event.bookingStatus)}`} title={`${event.customer.name} - ${event.packageName}`}>{event.customer.name}</button>)}</div></>}</div>;
        })}
      </div>
    </section>
  );
}