// web/src/components/FormBits.tsx
import React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
};
export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const base =
    'h-9 rounded px-3 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300';
  const theme =
    variant === 'primary'
      ? 'bg-blue-600 text-white hover:bg-blue-700'
      : variant === 'danger'
      ? 'bg-red-600 text-white hover:bg-red-700'
      : 'border border-slate-300 bg-white hover:bg-slate-50';
  return <button {...props} className={`${base} ${theme} ${className}`} />;
}

export function Field(props: { label?: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={props.className ?? ''}>
      {props.label && <label className="mb-1 block text-slate-600">{props.label}</label>}
      {props.children}
    </div>
  );
}
export function TextBox(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300 ${props.className ?? ''}`}
    />
  );
}
export function SelectBox(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300 ${props.className ?? ''}`}
    />
  );
}
export function Picker(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={props.type ?? 'date'}
      {...props}
      className={`h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300 ${props.className ?? ''}`}
    />
  );
}

/** Minimal code picker */
export function CodePicker(props: {
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  listId?: string;
  className?: string;
}) {
  return (
    <input
      list={props.listId}
      value={props.value ?? ''}
      onChange={(e) => props.onChange?.(e.target.value)}
      placeholder={props.placeholder}
      className={`h-9 w-full rounded bg-white px-2 shadow-sm ring-1 ring-slate-300 ${props.className ?? ''}`}
    />
  );
}

export function Pill({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700 ${className}`}>
      {children}
    </span>
  );
}
