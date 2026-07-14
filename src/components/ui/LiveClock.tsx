"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";

/** Live local time in the site's timezone — a small "I'm real" signal. */
export function LiveClock() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: site.timezone,
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="font-mono text-xs tracking-widest text-muted">
      {site.location.toUpperCase()} · <span className="text-ink tabular-nums">{time || "--:--:--"}</span> {site.timezoneLabel}
    </span>
  );
}
