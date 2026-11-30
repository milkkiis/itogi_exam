import { useRef, useState, type FormEvent } from 'react';
import emailjs from '@emailjs/browser';

type Fields = {
  name: string;
  email: string;
  message: string;
  consent: boolean;
};

type Errors = Partial<Record<keyof Fields, string>>;

const initial: Fields = { name: '', email: '', message: '', consent: false };

export default function ContactForm() {
  const [values, setValues] = useState<Fields>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const form = useRef<HTMLFormElement>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    setStatus('');

    const next: Errors = {};
    if (values.name.trim().length < 2) {
      next.name = 'Введите имя: минимум 2 символа.';
    }
    if (values.name.trim().length > 80) {
      next.name = 'Максимум 80 символов.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = 'Введите корректный email.';
    }
    if (values.message.trim().length < 10) {
      next.message = 'Напишите хотя бы 10 символов.';
    }
    if (values.message.length > 3000) {
      next.message = 'Максимум 3000 символов.';
    }
    if (!values.consent) {
      next.consent = 'Подтвердите согласие на передачу данных.';
    }

    setErrors(next);

    const first = Object.keys(next)[0];
    if (first) {
      form.current
        ?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
          `[name="${first}"]`
        )
        ?.focus();
      return;
    }

    const service = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const key = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!service || !template || !key) {
      setStatus(
        'Отправка не настроена владельцем сайта. Используйте email рядом с формой.'
      );
      return;
    }

    lock.current = true;
    setBusy(true);

    try {
      await emailjs.send(
        service,
        template,
        {
          from_name: values.name.trim(),
          reply_to: values.email.trim(),
          message: values.message.trim(),
        },
        { publicKey: key }
      );
      setValues(initial);
      setStatus('Сообщение отправлено. Спасибо за обращение!');
    } catch {
      setStatus(
        'Не удалось отправить сообщение. Попробуйте позже или напишите напрямую на email.'
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      ref={form}
      className="contact-form"
      onSubmit={submit}
      noValidate
      aria-busy={busy}
    >
      <div className="form-row">
        {(['name', 'email'] as const).map((field) => (
          <div className="field" key={field}>
            <label htmlFor={field}>
              {field === 'name' ? 'Ваше имя' : 'Email'}
            </label>
            <input
              id={field}
              name={field}
              type={field === 'email' ? 'email' : 'text'}
              autoComplete={field === 'name' ? 'name' : 'email'}
              required
              maxLength={field === 'name' ? 80 : 254}
              value={values[field]}
              onChange={(e) =>
                setValues({ ...values, [field]: e.target.value })
              }
              aria-invalid={Boolean(errors[field])}
              aria-describedby={errors[field] ? `${field}-error` : undefined}
              placeholder={
                field === 'name' ? 'Как к вам обращаться?' : 'you@example.com'
              }
            />
            {errors[field] && (
              <span className="field-error" id={`${field}-error`}>
                {errors[field]}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="field">
        <label htmlFor="message">О вашем проекте</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={3000}
          placeholder="Расскажите об идее, задачах и сроках…"
          value={values.message}
          onChange={(e) => setValues({ ...values, message: e.target.value })}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'message-error' : undefined}
        />
        {errors.message && (
          <span className="field-error" id="message-error">
            {errors.message}
          </span>
        )}
        <span className="counter">{values.message.length} / 3000</span>
      </div>

      <label className="consent">
        <input
          type="checkbox"
          name="consent"
          checked={values.consent}
          required
          onChange={(e) => setValues({ ...values, consent: e.target.checked })}
          aria-invalid={Boolean(errors.consent)}
          aria-describedby="privacy-note consent-error"
        />
        <span>
          Согласен(на) на передачу имени, email и сообщения через EmailJS для
          ответа на обращение.
        </span>
      </label>
      <span id="consent-error" className="field-error">
        {errors.consent}
      </span>
      <p id="privacy-note" className="muted fine">
        Данные формы передаются сервису EmailJS и владельцу сайта только при
        отправке. Не указывайте конфиденциальную информацию.
      </p>

      <button type="submit" className="button" disabled={busy}>
        {busy ? 'Отправляем…' : 'Отправить сообщение ↗'}
      </button>
      <p role="status" className="form-status">
        {status}
      </p>
    </form>
  );
}