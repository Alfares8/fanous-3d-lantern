import { MAX_QUANTITY, type LanternConfig, type OrderReceipt, type Quote } from '@fanous/core';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isDemo, OrderError, placeOrder, type OrderFailure } from '../api.ts';
import { formatPrice, LANGUAGES, type Language, type Texts } from '../i18n/index.ts';

interface OrderDialogProps {
  readonly config: LanternConfig;
  readonly quote: Quote;
  readonly language: Language;
  readonly texts: Texts;
  readonly onClose: () => void;
}

type Status =
  | { readonly step: 'form'; readonly failure?: OrderFailure }
  | { readonly step: 'sending' }
  | { readonly step: 'done'; readonly receipt: OrderReceipt };

/** Mounted only while open. The native dialog keeps focus inside and closes on Escape. */
export function OrderDialog({ config, quote, language, texts, onClose }: OrderDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>({ step: 'form' });
  const [quantity, setQuantity] = useState(1);
  const { form } = texts;
  const design = [
    texts.sides[config.sides],
    texts.patterns[config.pattern],
    texts.metals[config.metal],
    texts.glass[config.glass],
    texts.sizes[config.size],
  ].join(LANGUAGES[language].direction === 'rtl' ? '، ' : ', ');

  useEffect(() => dialog.current?.showModal(), []);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus({ step: 'sending' });
    try {
      const receipt = await placeOrder({
        config,
        name: String(data.get('name')),
        city: String(data.get('city')),
        quantity,
      });
      setStatus({ step: 'done', receipt });
    } catch (error) {
      setStatus({ step: 'form', failure: error instanceof OrderError ? error.reason : 'network' });
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="order-title"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] bg-paper p-6 text-ink"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <AnimatePresence mode="wait" initial={false}>
        {status.step === 'done' ? (
          <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <h2 id="order-title" className="font-display text-3xl">{form.doneTitle}</h2>
            <p className="mt-3 text-lg font-medium" dir="ltr">{status.receipt.id.slice(0, 8).toUpperCase()}</p>
            <p className="mt-3">
              {status.receipt.quantity} × {design}
              <span className="mt-1 block font-medium">{formatPrice(status.receipt.total, language)}</span>
            </p>
            <p className="mt-3 text-ink-soft">{isDemo ? form.doneDemo : form.doneLive}</p>
            <button type="button" className="mt-6 min-h-12 w-full border border-ink px-5" onClick={() => dialog.current?.close()}>
              {form.close}
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0 }} onSubmit={(event) => void submit(event)}>
            <h2 id="order-title" className="font-display text-3xl">{form.title}</h2>
            <p className="mt-2 text-pretty">{design}</p>
            <Field label={form.name} name="name" minLength={2} maxLength={80} autoComplete="given-name" />
            <Field label={form.city} name="city" minLength={2} maxLength={80} autoComplete="address-level2" />
            {/* A list, because an Arabic Chrome writes ٣ into number fields while the price next to it says 3. */}
            <label className="mt-4 block text-sm">
              {form.quantity}
              <select name="quantity" value={quantity} className={FIELD} onChange={(event) => setQuantity(Number(event.target.value))}>
                {Array.from({ length: MAX_QUANTITY }, (_, index) => (
                  <option key={index}>{index + 1}</option>
                ))}
              </select>
            </label>
            {status.step === 'form' && status.failure && (
              <p role="alert" className="mt-4 border-s-4 border-ember ps-3 text-sm">
                {status.failure === 'too-many' ? form.tooMany : form.failed}
              </p>
            )}
            <p className="mt-5 flex items-baseline justify-between border-t border-ink pt-3">
              {texts.total}
              <span className="font-display text-3xl tabular-nums">{formatPrice(quote.total * quantity, language)}</span>
            </p>
            <div className="mt-3 flex gap-3">
              <button type="submit" disabled={status.step === 'sending'} className="min-h-12 flex-1 bg-ink px-5 font-medium text-paper disabled:opacity-60">
                {status.step === 'sending' ? form.sending : form.send}
              </button>
              <button type="button" className="min-h-12 px-4" onClick={() => dialog.current?.close()}>{form.close}</button>
            </div>
            {isDemo && <p className="mt-3 text-sm text-ink-soft">{form.demo}</p>}
          </motion.form>
        )}
      </AnimatePresence>
    </dialog>
  );
}

const FIELD = 'mt-1 block min-h-12 w-full border border-ink-soft bg-transparent px-3 text-base text-ink';

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
}

function Field({ label, ...input }: FieldProps) {
  return (
    <label className="mt-4 block text-sm">
      {label}
      <input required className={FIELD} {...input} />
    </label>
  );
}
