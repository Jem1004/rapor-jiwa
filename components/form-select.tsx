"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type Opsi = { value: string; label: string };

/**
 * Select terkontrol yang menuliskan nilai terpilih ke hidden input `name`
 * agar bisa disubmit lewat Server Action (FormData).
 */
export function FormSelect({
  name,
  options,
  defaultValue = "",
  placeholder = "Pilih…",
  className,
  triggerClassName,
}: {
  name: string;
  options: Opsi[];
  defaultValue?: string;
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  // Base UI Select.Value merender nilai mentah (mis. UUID); tampilkan label
  // opsi terpilih secara eksplisit agar yang terlihat adalah namanya.
  const terpilih = options.find((o) => o.value === value);
  return (
    <div className={className}>
      <input type="hidden" name={name} value={value} />
      <Select value={value} onValueChange={(v) => setValue(String(v ?? ""))}>
        <SelectTrigger className={triggerClassName ?? "h-11 w-full"}>
          <SelectValue placeholder={placeholder}>
            {terpilih && terpilih.label ? (
              terpilih.label
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value || "_empty"} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
