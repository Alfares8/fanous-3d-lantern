import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface OptionGroupProps<T extends string | number> {
  readonly name: string;
  readonly legend: string;
  readonly options: readonly T[];
  readonly value: T;
  readonly labelOf: (option: T) => string;
  readonly onChange: (option: T) => void;
  /** Small drawing or colour sample above the label. */
  readonly sampleOf?: (option: T) => ReactNode;
}

/** Native radio buttons underneath, so arrow keys and screen readers work without extra code. */
export function OptionGroup<T extends string | number>(props: OptionGroupProps<T>) {
  const { name, legend, options, value, labelOf, onChange, sampleOf } = props;
  return (
    <div role="radiogroup" aria-labelledby={`${name}-legend`} className="border-t border-rule py-4 sm:grid sm:grid-cols-[5.5rem_1fr] sm:gap-4">
      <p id={`${name}-legend`} className="mb-3 text-sm text-ink-soft sm:mb-0 sm:pt-2">
        {legend}
      </p>
      <div className="grid auto-cols-fr grid-flow-col gap-2">
        {options.map((option) => {
          const selected = option === value;
          return (
            <label
              key={option}
              className="relative flex min-h-11 flex-col items-center justify-end gap-2 px-1 py-2 text-center text-xs min-[360px]:text-[0.8125rem] leading-tight has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={selected}
                onChange={() => onChange(option)}
              />
              {selected && (
                <motion.span
                  layoutId={`selected-${name}`}
                  className="absolute inset-0 border-[1.5px] border-ink"
                  transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                />
              )}
              {sampleOf?.(option)}
              <span className={selected ? 'font-medium' : 'text-ink-soft'}>{labelOf(option)}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
