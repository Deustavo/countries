'use client';

import { useId } from 'react';
import { cx } from '../cx';

export type SegmentedOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type SegmentedControlProps = {
  /** Rótulo do grupo (vira a `<legend>`). */
  legend: string;
  options: readonly SegmentedOption[];
  value: string;
  onChange?: (value: string) => void;
  /** Nome dos rádios; gerado se omitido. */
  name?: string;
  className?: string;
};

/**
 * Escolha única entre poucas opções, lado a lado. Rádios nativos dentro de um
 * `<fieldset>`: as setas do teclado trocam a opção pelo comportamento do navegador.
 */
export function SegmentedControl({
  legend,
  options,
  value,
  onChange,
  name,
  className,
}: SegmentedControlProps) {
  const generatedName = useId();
  const groupName = name ?? generatedName;

  return (
    <fieldset className={cx('flex min-w-0 flex-col gap-2', className)}>
      <legend className="mb-2 text-base font-bold">{legend}</legend>
      <div className="flex gap-2">
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={cx(
                'relative flex min-h-12 flex-1 items-center justify-center gap-1 rounded-button border-2 px-3 py-2',
                'text-base font-extrabold select-none',
                'transition-[transform,box-shadow,background-color] duration-100',
                'has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand',
                checked
                  ? 'border-brand bg-brand-soft text-brand-ink shadow-press-brand-soft'
                  : 'border-line bg-surface text-ink shadow-press',
                option.disabled
                  ? 'cursor-not-allowed opacity-50'
                  : 'cursor-pointer hover:brightness-95 active:translate-y-1 active:shadow-none',
              )}
            >
              <input
                type="radio"
                className="sr-only"
                name={groupName}
                value={option.value}
                checked={checked}
                disabled={option.disabled}
                onChange={() => onChange?.(option.value)}
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
