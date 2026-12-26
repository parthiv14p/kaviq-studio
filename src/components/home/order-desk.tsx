"use client";

import { Plus, Zap } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { useBrand } from "@/lib/brand";
import { ROOM, addOrder, board, items, moveOrder, openOrders, rush, stages, startRush, type Order } from "@/lib/orders";
import { pluck } from "@/lib/sound";

/** A working order board. Drag a card, or press it to move it on. The screen and the stacks in the studio follow. */
export function OrderDesk() {
  const b = board.use(), hour = rush.use(), busy = hour.left > 0, name = useBrand();
  const columns = useRef<HTMLOListElement>(null);
  const grab = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const [drag, setDrag] = useState<{ id: number; x: number; y: number; over: number } | null>(null);
  const [said, setSaid] = useState("");
  const full = openOrders(b) >= ROOM;

  const move = (o: Order, stage: number) => { if (stage === o.stage) return; moveOrder(o.id, stage); pluck(stage * 4 + o.item, 0.8); setSaid(`Order ${o.id}, ${items[o.item]}, is now in ${stages[stage]}.`); };
  const columnAt = (x: number) => { const all = [...columns.current!.children].map((c) => c.getBoundingClientRect()); const i = all.findIndex((r) => x < r.right); return i < 0 ? all.length - 1 : i; };
  const down = (e: PointerEvent<HTMLButtonElement>, o: Order) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); grab.current = { x: e.clientX, y: e.clientY, id: o.id, moved: false }; };
  const slide = (e: PointerEvent) => {
    const g = grab.current; if (!g) return; const x = e.clientX - g.x, y = e.clientY - g.y;
    if (!g.moved && Math.hypot(x, y) < 7) return; g.moved = true; setDrag({ id: g.id, x, y, over: columnAt(e.clientX) });
  };
  const drop = (e: PointerEvent, o: Order) => { const g = grab.current; if (g?.moved) move(o, columnAt(e.clientX)); setDrag(null); if (g?.moved) setTimeout(() => { grab.current = null; }, 0); else grab.current = null; };
  // The click that ends a drag is not a press.
  const press = (o: Order, byKey: boolean) => {
    if (grab.current?.moved) return;
    move(o, o.stage + 1);
    // The card changes column, so keyboard focus goes with it, or to the next card once it is done.
    if (byKey) requestAnimationFrame(() => (columns.current?.querySelector<HTMLElement>(`[data-order="${o.id}"]`) ?? columns.current?.querySelector<HTMLElement>("[data-order]"))?.focus());
  };

  return (
    <div className="mt-5" role="group" aria-label="Order board demo">
      <p className="flex items-baseline justify-between gap-4 font-semibold"><span>{name ? `${name} orders` : "Today’s orders"}</span><span className="text-sm font-medium">Demo, sample data</span></p>
      <ol ref={columns} className="mt-2 grid grid-cols-3 border-2 border-navy">
        {stages.map((s, n) => {
          const list = b.orders.filter((o) => o.stage === n), shown = n === 2 ? list.slice(-3).reverse() : list.slice(0, 3);
          return (
            <li key={s} className={`min-h-36 min-w-0 lg:min-h-46 border-navy/30 p-1.5 transition-colors duration-200 not-first:border-l lg:p-2.5 ${drag?.over === n ? "bg-mist" : ""}`}>
              <p className="flex justify-between px-1 text-sm font-semibold"><span>{s}</span><span>{n === 2 ? b.done.reduce((x, y) => x + y, 0) : list.length}</span></p>
              <ul className="mt-1.5 space-y-1.5">
                {shown.map((o) => {
                  const held = drag?.id === o.id, words = <><span className="block truncate font-semibold">{items[o.item]}</span><span className="block text-xs">No. {o.id}</span></>;
                  return (
                    <li key={o.id} className={held ? "relative z-10" : ""}>
                      {n === 2 ? <div className="bg-navy px-2 py-1 text-sm leading-tight text-cream">{words}</div> : (
                        <button
                          type="button" data-order={o.id} onClick={(e) => press(o, e.detail === 0)} onPointerDown={(e) => down(e, o)} onPointerMove={slide} onPointerUp={(e) => drop(e, o)} onPointerCancel={() => { grab.current = null; setDrag(null); }}
                          aria-label={`Order ${o.id}, ${items[o.item]}. Move to ${stages[n + 1]}`} style={held ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(${Math.max(-6, Math.min(6, drag.x / 18))}deg)` } : undefined}
                          className={`block w-full cursor-grab touch-pan-y border-2 border-navy bg-cream px-2 py-1 text-left text-sm leading-tight select-none hover:bg-mist active:cursor-grabbing ${held ? "shadow-[0_14px_24px_-10px_var(--color-navy)]" : "transition-transform duration-300 ease-settle"}`}
                        >{words}</button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {n < 2 && list.length > 3 && <p className="mt-1 px-1 text-xs">and {list.length - 3} more</p>}
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 lg:gap-2">
        {items.map((item, i) => (
          <button key={item} type="button" disabled={full || busy} onClick={() => { if (addOrder(i)) { pluck(i, 0.6); setSaid(`${item} added to New.`); } }} className="inline-flex min-h-10 items-center gap-1.5 border-2 border-navy px-2 text-sm font-semibold transition-colors duration-200 lg:px-2.5 enabled:hover:bg-navy enabled:hover:text-cream disabled:cursor-not-allowed disabled:opacity-50"><Plus aria-hidden className="size-4 max-lg:hidden" /><span className="sr-only">Add </span>{item}</button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" disabled={busy} onClick={() => startRush((item) => pluck(item * 2 + 4, 0.7))} className="inline-flex min-h-11 items-center gap-2 bg-navy px-4 text-sm font-semibold text-cream transition-colors duration-200 enabled:hover:bg-deep disabled:cursor-progress"><Zap aria-hidden className="size-4" />{busy ? `${hour.count} finished` : "Start rush hour"}</button>
        <p className="min-w-0 flex-1 basis-48 text-sm">{busy ? "Orders are pouring in." : hour.count ? `${hour.count} orders finished in 7 seconds. None lost.` : full ? "The board is full. Finish an order to make room." : <>Drag an order to Done.<span className="still:hidden"> It lands on a stack in the studio.</span></>}</p>
      </div>
      <p aria-live="polite" className="sr-only">{said}</p>
    </div>
  );
}
