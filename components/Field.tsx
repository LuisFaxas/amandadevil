"use client";

import { ReactNode } from "react";

interface FieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ label, hint, children, className = "" }: FieldProps) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="block mt-1 text-[11px] text-ash/70">{hint}</span>}
    </label>
  );
}

interface TextProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function TextInput({ value, onChange, placeholder }: TextProps) {
  return (
    <input
      type="text"
      className="input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

interface NumberProps {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  min?: number;
  max?: number;
}

export function NumberInput({
  value,
  onChange,
  placeholder,
  min,
  max,
}: NumberProps) {
  return (
    <input
      type="number"
      className="input"
      value={value ?? ""}
      min={min}
      max={max}
      onChange={(e) => {
        const v = e.target.value;
        onChange(v === "" ? null : Number(v));
      }}
      placeholder={placeholder}
    />
  );
}

interface AreaProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}

export function Textarea({ value, onChange, placeholder, rows = 4 }: AreaProps) {
  return (
    <textarea
      className="textarea"
      value={value}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

interface SelectProps<T extends string> {
  value: T;
  onChange: (v: T) => void;
  options: readonly T[] | T[];
}

export function Select<T extends string>({
  value,
  onChange,
  options,
}: SelectProps<T>) {
  return (
    <select
      className="select"
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

interface CheckProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}

export function Checkbox({ checked, onChange, label }: CheckProps) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-gilt h-4 w-4"
      />
      <span className="text-sm text-pearl">{label}</span>
    </label>
  );
}

interface RatingProps {
  value: number;
  onChange: (v: number) => void;
  max?: number;
}

export function RatingSlider({ value, onChange, max = 10 }: RatingProps) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={1}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-gilt"
      />
      <span className="font-serif italic text-pearl w-10 text-right">
        {value}/{max}
      </span>
    </div>
  );
}
