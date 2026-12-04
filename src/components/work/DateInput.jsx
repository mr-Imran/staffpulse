import DatePicker from "react-datepicker";
import { CalendarDays } from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";

export default function DateInput({ selected, onChange, id }) {
  return (
    <div className="relative">
      <DatePicker
        id={id}
        selected={selected}
        onChange={onChange}
        maxDate={new Date()}
        dateFormat="dd MMM yyyy"
        className="input pr-10"
        popperPlacement="bottom-end"
      />
      <CalendarDays className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-400" />
    </div>
  );
}
