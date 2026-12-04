import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import { Check, ChevronDown } from "lucide-react";

/**
 * Headless UI dropdown. options: [{ value, label }].
 * Shows `placeholder` until a value is chosen.
 */
export default function SelectField({ value, onChange, options, placeholder = "Select", error, className = "", buttonClassName = "", id }) {
  const selected = options.find((o) => o.value === value);
  return (
    <Listbox value={value} onChange={onChange}>
      <div className={`relative ${className}`}>
        <ListboxButton
          id={id}
          className={`input flex items-center justify-between gap-2 text-left ${error ? "input-error" : ""} ${buttonClassName}`}
        >
          <span className={`truncate ${selected ? "" : "text-ink-400"}`}>{selected ? selected.label : placeholder}</span>
          <ChevronDown className="size-4 shrink-0 text-ink-400" />
        </ListboxButton>
        <ListboxOptions
          anchor="bottom start"
          transition
          className="z-50 mt-1 max-h-64 w-[var(--button-width)] overflow-auto rounded-xl border border-ink-100 bg-white p-1 shadow-xl transition duration-100 focus:outline-none data-closed:opacity-0"
        >
          {options.map((o) => (
            <ListboxOption
              key={String(o.value)}
              value={o.value}
              className="group flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-ink-700 select-none data-focus:bg-pulse-50 data-focus:text-pulse-800 data-selected:font-semibold"
            >
              <span className="truncate">{o.label}</span>
              <Check className="invisible size-4 text-pulse-600 group-data-selected:visible" />
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  );
}
