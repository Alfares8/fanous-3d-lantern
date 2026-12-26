import { MAX_QUANTITY, type LanternConfig, type OrderReceipt } from '@fanous/core';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isDemo, OrderError, placeOrder, type OrderFailure } from '../api.ts';
import type { Texts } from '../i18n/index.ts';

interface OrderDialogProps {
  readonly config: LanternConfig;
  readonly texts: Texts;
  readonly onClose: () => void;
}

type Status =
  | { readonly step: 'form'; readonly failure?: OrderFailure }
  | { readonly step: 'sending' }
  | { readonly step: 'done'; readonly receipt: OrderReceipt };

/** Mounted only while open. The native dialog keeps focus inside and closes on Escape. */
export function OrderDialog({ config, texts, onClose }: OrderDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>({ step: 'form' });
  const { form } = texts;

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
        quantity: Number(data.get('quantity')),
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
            <p className="mt-3 text-ink-soft">{isDemo ? form.doneDemo : form.doneLive}</p>
            <button type="button" className="mt-6 min-h-12 w-full border border-ink px-5" onClick={() => dialog.current?.close()}>
              {form.close}
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" exit={{ opacity: 0 }} onSubmit={(event) => void submit(event)}>
            <h2 id="order-title" className="font-display text-3xl">{form.title}</h2>
            {isDemo && <p className="mt-2 text-sm text-ink-soft">{form.demo}</p>}
            <Field label={form.name} name="name" minLength={2} maxLength={80} autoComplete="given-name" />
            <Field label={form.city} name="city" minLength={2} maxLength={80} autoComplete="address-level2" />
            <Field label={form.quantity} name="quantity" type="number" min={1} max={MAX_QUANTITY} defaultValue={1} inputMode="numeric" />
            {status.step === 'form' && status.failure && (
              <p role="alert" className="mt-4 border-s-4 border-ember ps-3 text-sm">
                {status.failure === 'too-many' ? form.tooMany : form.failed}
              </p>
            )}
            <div className="mt-6 flex gap-3">
              <button type="submit" disabled={status.step === 'sending'} className="min-h-12 flex-1 bg-ink px-5 font-medium text-paper disabled:opacity-60">
                {status.step === 'sending' ? form.sending : form.send}
              </button>
              <button type="button" className="min-h-12 px-4" onClick={() => dialog.current?.close()}>{form.close}</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </dialog>
  );
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
}

function Field({ label, ...input }: FieldProps) {
  return (
    <label className="mt-4 block text-sm">
      {label}
      <input required className="mt-1 block min-h-12 w-full border border-ink-soft bg-transparent px-3 text-base text-ink" {...input} />
    </label>
  );
}
