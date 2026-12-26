import { PRICE_LINES, type Quote } from '@fanous/core';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import { formatNumber, formatPrice, type Language, type Texts } from '../i18n/index.ts';

interface PriceProps {
  readonly quote: Quote;
  readonly language: Language;
  readonly texts: Texts;
}

/** The title block of the drawing: measurements first, then what they cost. */
export function TitleBlock({ quote, language, texts }: PriceProps) {
  const rows: readonly (readonly [string, string])[] = [
    [texts.openings, formatNumber(quote.facts.openings, language)],
    [texts.cutLength, `${formatNumber(quote.facts.cutMetres, language)} ${texts.metres}`],
    ...PRICE_LINES.map((line) => [texts.lines[line], formatPrice(quote.lines[line], language)] as const),
  ];
  return (
    <dl className="mt-2 grid grid-cols-2 border-s border-t border-ink text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-1 border-e border-b border-ink px-2 py-2.5 sm:gap-2 sm:px-3">
          <dt className="text-ink-soft">{label}</dt>
          <dd className="font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Total({ quote, language }: Omit<PriceProps, 'texts'>) {
  const amount = useMotionValue(quote.total);
  const text = useTransform(amount, (value) => formatPrice(Math.round(value), language));
  useEffect(() => {
    const motionControls = animate(amount, quote.total, { duration: 0.5, ease: 'easeOut' });
    return () => motionControls.stop();
  }, [amount, quote.total]);
  return <motion.span className="font-display text-3xl tabular-nums">{text}</motion.span>;
}
