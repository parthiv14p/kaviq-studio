"use client";

import { useEffect, useState } from "react";

const rooms = [["#top", "Courtyard"], ["#selected", "Gallery"], ["#create", "Workshop"], ["#studio", "Tower"], ["#process", "Stairs"], ["#your-project", "Roof"]];

/** A small plan of the studio. Shows which room you are in and takes you to any other. */
export function Rooms() {
  const [here, setHere] = useState(0), [inside, setInside] = useState(false);
  useEffect(() => {
    const read = () => { let n = 0; rooms.forEach(([id], i) => { const r = document.querySelector(id)?.getBoundingClientRect(); if (r && r.top < innerHeight * 0.55) n = i; }); setHere(n); setInside(scrollY > innerHeight * 0.9); };
    read(); window.addEventListener("scroll", read, { passive: true }); return () => window.removeEventListener("scroll", read);
  }, []);
  return (
    <nav aria-label="Rooms on this page" className={`fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 transition-[opacity,visibility] duration-500 lg:block ${inside ? "" : "live:invisible live:opacity-0"}`}>
      <ol className="flex flex-col items-end">
        {rooms.map(([id, name], i) => (
          <li key={id}>
            <a href={id} aria-current={i === here ? "location" : undefined} className="group flex h-11 items-center gap-3 text-sm font-semibold text-navy">
              <span className={`pointer-events-none bg-light px-2.5 py-1 transition duration-300 ease-settle group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 translate-x-2 opacity-0`}>{name}</span>
              <span aria-hidden className={`grid h-8 place-items-center border-2 border-navy outline-1 outline-light transition-[width,background-color] duration-500 ease-settle ${i === here ? "w-6 bg-navy" : "w-3.5 bg-light group-hover:w-5"}`} style={{ borderRadius: "99px 99px 0 0" }} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
