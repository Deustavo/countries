'use client';

import { useId } from 'react';
import { cx } from '../cx';

export type SwitchProps = {
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  /** Texto de apoio abaixo do rótulo, ligado ao controle por `aria-describedby`. */
  description?: string;
  className?: string;
};

/** Interruptor liga/desliga (`role="switch"`), com rótulo e descrição opcional. */
export function Switch({ label, checked, onChange, description, className }: SwitchProps) {
  const id = useId();
  const descriptionId = `${id}-description`;

  return (
    <div className={cx('flex items-center justify-between gap-4', className)}>
      <div className="flex flex-col">
        <label htmlFor={id} className="cursor-pointer text-base font-bold">
          {label}
        </label>
        {description && (
          <span id={descriptionId} className="text-[1rem] leading-snug">
            {description}
          </span>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? descriptionId : undefined}
        onClick={() => onChange?.(!checked)}
        className={cx(
          'relative inline-flex h-8 w-14.5 shrink-0 cursor-pointer items-center rounded-button border',
          'transition-colors duration-150',
          'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
          checked
            ? 'border-brand-strong bg-brand-strong'
            : 'border-line-strong bg-canvas hover:border-brand',
        )}
      >
        <span
          aria-hidden="true"
          className={cx(
            'size-5.5 rounded-[3px]',
            'motion-safe:transition-transform motion-safe:duration-150',
            checked ? 'translate-x-7.5 bg-on-brand' : 'translate-x-1 bg-line-strong',
          )}
        />
      </button>
    </div>
  );
}
