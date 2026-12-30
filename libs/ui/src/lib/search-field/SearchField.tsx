'use client';

import { useId } from 'react';
import { cx } from '../cx';

export type SearchFieldProps = {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
};

/** Campo de busca com rótulo visível (`<label>` + `<input type="search">`). */
export function SearchField({ label, value, onChange, placeholder, className }: SearchFieldProps) {
  const id = useId();
  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="text-sm font-bold text-muted">
        {label}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => onChange?.(event.target.value)}
        className={cx(
          'min-h-12 w-full rounded-button border-2 border-line bg-canvas px-4 py-2 text-base text-ink',
          'placeholder:text-muted focus:border-brand focus:bg-surface',
          'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
        )}
      />
    </div>
  );
}
