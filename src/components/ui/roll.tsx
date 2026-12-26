/** Label that rolls over to a copy of itself, letter by letter, when its parent `group` is hovered or focused. */
export function Roll({ children }: { children: string }) {
  const row = (hidden: boolean) => (
    <span aria-hidden className={`block ${hidden ? "absolute inset-0" : ""}`}>
      {[...children].map((ch, i) => (
        <span key={i} style={{ transitionDelay: `${i * 18}ms` }} className={`inline-block whitespace-pre transition-transform duration-500 ease-ribbon ${hidden ? "translate-y-[110%] rotate-12 group-hover:translate-y-0 group-hover:rotate-0 group-focus-visible:translate-y-0 group-focus-visible:rotate-0" : "group-hover:-translate-y-[110%] group-hover:-rotate-12 group-focus-visible:-translate-y-[110%]"}`}>{ch}</span>
      ))}
    </span>
  );
  return <span className="relative inline-block overflow-hidden whitespace-nowrap"><span className="sr-only">{children}</span>{row(false)}{row(true)}</span>;
}
