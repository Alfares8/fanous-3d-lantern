import type { LanternConfig } from '@fanous/core';
import { useEffect, useRef, useState } from 'react';
import type { LanternScene, View } from '../scene/LanternScene.ts';
import type { Texts } from '../i18n/index.ts';

const VIEWS: readonly View[] = ['lantern', 'wall', 'detail'];

interface StageProps {
  readonly config: LanternConfig;
  readonly texts: Texts;
}

export function Stage({ config, texts }: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<LanternScene | null>(null);
  const latest = useRef(config);
  const [failed, setFailed] = useState(false);
  const [lit, setLit] = useState(true);
  const [view, setView] = useState<View>('lantern');

  // Three.js is by far the largest part of the app, so it loads after the first paint.
  useEffect(() => {
    let cancelled = false;
    import('../scene/LanternScene.ts')
      .then(({ LanternScene: Scene }) => {
        if (cancelled || !canvas.current) return;
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        scene.current = new Scene(canvas.current, latest.current, { still });
      })
      .catch((error: unknown) => {
        console.error(error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    latest.current = config;
    scene.current?.setConfig(config);
  }, [config]);
  useEffect(() => scene.current?.setLit(lit), [lit]);
  useEffect(() => scene.current?.setView(view), [view]);

  if (failed) return <p className="m-auto max-w-sm p-8 text-center text-paper">{texts.noWebgl}</p>;

  return (
    <>
      <canvas ref={canvas} className="absolute inset-0 size-full cursor-grab active:cursor-grabbing" role="img" aria-label={texts.stage} />
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-x-3 bg-linear-to-t text-sm sm:text-base from-night to-transparent px-5 pt-10 pb-3 sm:px-8 sm:pb-6">
        <div role="group" aria-label={texts.viewsLabel} className="flex gap-4 sm:gap-5">
          {VIEWS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === view}
              className="min-h-11 text-paper/80 underline-offset-8 decoration-1 hover:text-paper aria-pressed:text-paper aria-pressed:underline"
              onClick={() => setView(option)}
            >
              {texts.views[option]}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="min-h-11 border border-paper/60 px-3 text-paper sm:px-4 hover:border-paper"
          onClick={() => setLit((on) => !on)}
        >
          {lit ? texts.lightOff : texts.lightOn}
        </button>
      </div>
    </>
  );
}
