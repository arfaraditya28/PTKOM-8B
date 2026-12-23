"use client";
import { useEffect, useId, useRef, useState } from "react";

export type DropdownOption = { value: string; label: string };

export function statusOptions(labels: Record<string, string>, allLabel = "Semua status"): DropdownOption[] {
  return [{ value: "", label: allLabel }, ...Object.entries(labels).map(([value, label]) => ({ value, label }))];
}

type DropdownProps = {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  /** Label yang ikut tampil di tombol saat sebuah nilai dipilih, mis. "Status: Selesai". */
  prefix?: string;
  id?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
};

export function Dropdown({ value, onChange, options, placeholder = "Pilih", prefix, id, ariaLabel, ariaLabelledBy, className = "" }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selectedIndex = options.findIndex(o => o.value === value);
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    // Fase capture agar Escape hanya menutup dropdown, bukan modal di belakangnya.
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") { event.stopPropagation(); setOpen(false); }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape, true);
    };
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function openList() {
    setActive(Math.max(0, selectedIndex));
    setOpen(true);
  }
  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    button.current?.focus();
  }
  function onKeyDown(event: React.KeyboardEvent) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) { event.preventDefault(); openList(); }
      return;
    }
    const last = options.length - 1;
    const moves: Record<string, number> = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last };
    if (event.key in moves) { event.preventDefault(); setActive(moves[event.key]); }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); choose(active); }
    else if (event.key === "Tab") setOpen(false);
  }

  return <div ref={root} className={`relative ${className}`}>
    <button
      ref={button}
      id={id}
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={listId}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-activedescendant={open ? `${listId}-${active}` : undefined}
      onClick={() => (open ? setOpen(false) : openList())}
      onKeyDown={onKeyDown}
      className={`tap flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm shadow-sm outline-none transition focus:border-brand focus:ring-1 focus:ring-brand ${open ? "border-brand ring-1 ring-brand" : "border-control hover:border-slate-600"}`}
    >
      <span className={`truncate ${selected ? "font-medium text-navy" : "text-slate-500"}`}>{prefix && value && <span className="font-normal text-slate-500">{prefix}: </span>}{selected?.label ?? placeholder}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
        className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180 text-brand" : "text-slate-500"}`}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    {open && <ul
      ref={list}
      id={listId}
      role="listbox"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className="absolute left-0 z-40 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-[0_8px_20px_-8px_rgba(15,54,95,0.35)]"
    >
      {options.length === 0 && <li className="px-3 py-1.5 text-sm text-slate-500">Belum ada pilihan.</li>}
      {options.map((option, index) => {
        const isSelected = option.value === value;
        const isActive = index === active;
        return <li
          key={option.value || "__all"}
          id={`${listId}-${index}`}
          data-index={index}
          role="option"
          aria-selected={isSelected}
          onMouseEnter={() => setActive(index)}
          onMouseDown={e => e.preventDefault()}
          onClick={() => choose(index)}
          className={`truncate px-3 py-1.5 text-sm transition-colors max-md:py-3 pointer-coarse:py-3 ${isSelected ? "bg-brand font-semibold text-white" : isActive ? "bg-[#EAF2FB] text-navy" : "text-slate-800"}`}
        >
          {option.label}
        </li>;
      })}
    </ul>}
  </div>;
}
