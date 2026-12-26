import { panelToSvg, toPath, type Lantern, type LanternConfig } from '@fanous/core';
import { AnimatePresence, motion } from 'framer-motion';
import { formatNumber, LANGUAGES, type Language, type Texts } from '../i18n/index.ts';
import { GLASS_LOOK } from '../scene/looks.ts';

interface PanelDrawingProps {
  readonly lantern: Lantern;
  readonly config: LanternConfig;
  readonly language: Language;
  readonly texts: Texts;
}

/** Space around the sheet for the dimension lines, relative to its height. */
const MARGIN = 0.16;

export function PanelDrawing({ lantern, config, language, texts }: PanelDrawingProps) {
  const { panel } = lantern;
  const { width, height } = panel;
  const gap = height * MARGIN;
  const unit = height / 100;
  const left = -width / 2;
  const top = -height / 2;
  const { direction } = LANGUAGES[language];
  const size = (value: number) => `${formatNumber(Math.round(value), language)} ${texts.millimetres}`;

  return (
    <figure className="border-t border-rule pt-4">
      <figcaption className="text-sm text-ink-soft">{texts.drawing}</figcaption>
      <div className="grid-paper mt-3 flex justify-center border border-rule">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.svg
            key={`${config.sides}-${config.pattern}-${config.size}`}
            viewBox={`${left - gap} ${top - gap * 0.45} ${width + gap * 2} ${height + gap * 1.5}`}
            className="h-80 w-full"
            direction="ltr"
            role="img"
            aria-label={`${texts.drawing}: ${size(width)} × ${size(height)}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <rect x={left} y={top} width={width} height={height} className="fill-paper stroke-ink" strokeWidth={unit * 0.55} />
            <path d={toPath(panel.holes)} className="stroke-ink" strokeWidth={unit * 0.38} style={{ fill: GLASS_LOOK[config.glass].color, fillOpacity: 0.42, transition: 'fill 0.5s' }} />
            <Dimension x1={left} y1={-top + gap * 0.42} x2={-left} y2={-top + gap * 0.42} unit={unit} label={size(width)} direction={direction} />
            <Dimension x1={-left + gap * 0.42} y1={top} x2={-left + gap * 0.42} y2={-top} unit={unit} label={size(height)} direction={direction} />
          </motion.svg>
        </AnimatePresence>
      </div>
      <button
        type="button"
        className="mt-3 min-h-11 text-sm font-medium underline decoration-1 underline-offset-4 hover:decoration-2"
        onClick={() => download(panelToSvg(panel, `Fanous ${config.pattern} ${config.sides} ${config.size}`), `fanous-${config.pattern}-${config.sides}-${config.size}.svg`)}
      >
        {texts.download}
      </button>
    </figure>
  );
}

interface DimensionProps {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly unit: number;
  readonly label: string;
  readonly direction: 'rtl' | 'ltr';
}

/** Dimension line as in a workshop drawing: thin line, two ticks, value alongside. */
function Dimension({ x1, y1, x2, y2, unit, label, direction }: DimensionProps) {
  const vertical = x1 === x2;
  const tick = unit * 1.8;
  const x = (x1 + x2) / 2;
  const y = (y1 + y2) / 2;
  return (
    <g className="stroke-ink" strokeWidth={unit * 0.3}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <line x1={x1 - tick} y1={y1 + tick} x2={x1 + tick} y2={y1 - tick} />
      <line x1={x2 - tick} y1={y2 + tick} x2={x2 + tick} y2={y2 - tick} />
      <text
        x={x}
        y={y}
        dy={vertical ? unit * 6 : unit * 7}
        transform={vertical ? `rotate(90 ${x} ${y}) translate(0 ${-unit * 9.5})` : undefined}
        textAnchor="middle"
        direction={direction}
        fontSize={unit * 5}
        className="fill-ink"
        stroke="none"
      >
        {label}
      </text>
    </g>
  );
}

function download(text: string, fileName: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
  link.click();
  URL.revokeObjectURL(url);
}
