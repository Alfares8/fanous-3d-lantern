import { buildLantern, GLASS_IDS, METAL_IDS, PATTERN_IDS, quote, SIDES, SIZE_IDS } from '@fanous/core';
import { MotionConfig } from 'framer-motion';
import { useMemo, useState } from 'react';
import { LanguageSwitch } from './components/LanguageSwitch.tsx';
import { OptionGroup } from './components/OptionGroup.tsx';
import { OrderDialog } from './components/OrderDialog.tsx';
import { PanelDrawing } from './components/PanelDrawing.tsx';
import { TitleBlock, Total } from './components/Price.tsx';
import { GlassSample, MetalSample, PatternSample, PlanSample } from './components/samples.tsx';
import { Stage } from './components/Stage.tsx';
import { useLantern } from './state.ts';

export function App() {
  const { config, language, texts, change, setLanguage } = useLantern();
  const [ordering, setOrdering] = useState(false);
  const lantern = useMemo(() => buildLantern(config), [config]);
  const price = useMemo(() => quote(config), [config]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="lg:grid lg:h-dvh lg:grid-cols-[1fr_minmax(26rem,31rem)]">
        <section className="on-night sticky top-0 flex h-[54svh] bg-night lg:relative lg:h-auto">
          <Stage config={config} texts={texts} />
          <div className="absolute inset-x-0 top-0 flex justify-end bg-linear-to-b from-night to-transparent px-5 pt-2 pb-8 sm:px-8 sm:pt-4">
            <LanguageSwitch language={language} label={texts.language} onChange={setLanguage} />
          </div>
        </section>

        <main className="relative flex flex-col bg-paper lg:overflow-y-auto">
          <div className="flex-1 px-5 pt-6 pb-8 sm:px-8">
            <h1 className="font-display text-6xl leading-none">{texts.brand}</h1>
            <p className="mt-3 mb-6 max-w-sm text-lg leading-relaxed text-balance">{texts.intro}</p>

            <OptionGroup name="sides" legend={texts.groups.sides} options={SIDES} value={config.sides} labelOf={(id) => texts.sides[id]} sampleOf={(id) => <PlanSample sides={id} />} onChange={(id) => change('sides', id)} />
            <OptionGroup name="pattern" legend={texts.groups.pattern} options={PATTERN_IDS} value={config.pattern} labelOf={(id) => texts.patterns[id]} sampleOf={(id) => <PatternSample pattern={id} />} onChange={(id) => change('pattern', id)} />
            <OptionGroup name="metal" legend={texts.groups.metal} options={METAL_IDS} value={config.metal} labelOf={(id) => texts.metals[id]} sampleOf={(id) => <MetalSample metal={id} />} onChange={(id) => change('metal', id)} />
            <OptionGroup name="glass" legend={texts.groups.glass} options={GLASS_IDS} value={config.glass} labelOf={(id) => texts.glass[id]} sampleOf={(id) => <GlassSample glass={id} />} onChange={(id) => change('glass', id)} />
            <OptionGroup name="size" legend={texts.groups.size} options={SIZE_IDS} value={config.size} labelOf={(id) => texts.sizes[id]} onChange={(id) => change('size', id)} />

            <PanelDrawing lantern={lantern} config={config} language={language} texts={texts} />
            <TitleBlock quote={price} language={language} texts={texts} />
          </div>

          <footer className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-ink bg-paper px-5 py-3 sm:px-8">
            <p className="leading-tight">
              <span className="block text-sm text-ink-soft">{texts.total}</span>
              <Total quote={price} language={language} />
            </p>
            <button type="button" className="min-h-12 bg-ember px-6 font-medium hover:brightness-105" onClick={() => setOrdering(true)}>
              {texts.order}
            </button>
          </footer>
        </main>
      </div>
      {ordering && <OrderDialog config={config} quote={price} language={language} texts={texts} onClose={() => setOrdering(false)} />}
    </MotionConfig>
  );
}
