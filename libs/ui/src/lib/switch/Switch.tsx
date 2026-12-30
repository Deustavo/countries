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
          <span id={descriptionId} className="text-sm text-muted">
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
          'relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2',
          'transition-colors duration-150',
          'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-brand',
          checked ? 'border-brand-strong bg-brand-strong' : 'border-line-strong bg-line',
        )}
      >
        <span
          aria-hidden="true"
          className={cx(
            'flex size-6 items-center justify-center rounded-full bg-surface shadow',
            'motion-safe:transition-transform motion-safe:duration-150',
            checked ? 'translate-x-6' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  );
}
