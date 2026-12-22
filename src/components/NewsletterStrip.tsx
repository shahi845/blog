import { useState, type FormEvent } from 'react';
import { subscribeToNewsletter } from '../services/blogService';
import { validateEmail } from '../utils/blog';

interface NewsletterStripProps {
  variant?: 'band' | 'compact';
  idPrefix?: string;
}

export function NewsletterStrip({
  variant = 'band',
  idPrefix = 'newsletter',
}: NewsletterStripProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'subscribed' | 'already'>('idle');

  const inputId = `${idPrefix}-email`;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationError = validateEmail(email);
    if (validationError) {
      setError(validationError);
      setStatus('idle');
      return;
    }

    setError(null);
    setStatus('submitting');
    try {
      const result = await subscribeToNewsletter(email);
      if (result === 'already_subscribed') {
        setStatus('already');
      } else {
        setStatus('subscribed');
      }
      setEmail('');
    } catch {
      setStatus('idle');
      setError('Could not save your subscription right now. Please try again in a moment.');
    }
  }

  if (variant === 'compact') {
    return (
      <form onSubmit={handleSubmit} noValidate className="w-full">
        <label htmlFor={inputId} className="sr-only">
          Email address for the Marginalia dispatch
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id={inputId}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder="you@domain.com"
            className="flex-1 bg-[#FBF9F5] border border-[#C9C0B0] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none min-h-[42px]"
          />
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="px-5 py-2.5 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#172554] disabled:opacity-60 transition-colors cursor-pointer min-h-[42px]"
          >
            {status === 'submitting' ? 'Sending...' : 'Subscribe'}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs text-[#991B1B] font-medium">
            {error}
          </p>
        )}
        {status === 'subscribed' && (
          <p role="status" className="mt-2 text-xs text-[#14532D] font-medium">
            Subscribed — thank you for joining the quiet dispatch.
          </p>
        )}
        {status === 'already' && (
          <p role="status" className="mt-2 text-xs text-[#57534E] font-medium">
            Thank you — that address is already recorded on the list.
          </p>
        )}
      </form>
    );
  }

  return (
    <section
      aria-labelledby={`${idPrefix}-heading`}
      className="bg-[#F2EDE4] border-t border-b border-[#D6CEBE] py-12 md:py-16"
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs text-[#78716C] mb-2">
            Occasional Dispatch
          </p>
          <h2
            id={`${idPrefix}-heading`}
            className="font-display text-2xl md:text-3xl font-semibold text-[#1C1917] mb-2"
          >
            New essays, sent quietly by email.
          </h2>
          <p className="font-prose text-[15px] md:text-base text-[#57534E] max-w-xl leading-relaxed">
            No weekly quotas, no tracking pixels. Just a plain letter whenever a new
            piece on software, design, or everyday craft leaves the desk.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="lg:col-span-5">
          <label htmlFor={inputId} className="block text-xs font-medium text-[#57534E] mb-2">
            Reader Email Address
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id={inputId}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder="reader@example.com"
              className="flex-1 bg-[#FBF9F5] border border-[#C9C0B0] px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1E3A8A] focus:outline-none min-h-[44px]"
            />
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="px-6 py-2.5 bg-[#1E3A8A] text-[#FBF9F5] text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#172554] disabled:opacity-60 transition-colors cursor-pointer min-h-[44px]"
            >
              {status === 'submitting' ? 'Subscribing...' : 'Join Dispatch'}
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-2.5 text-xs text-[#991B1B] font-medium">
              {error}
            </p>
          )}
          {status === 'subscribed' && (
            <p role="status" className="mt-2.5 text-xs text-[#14532D] font-medium">
              Thank you — your email has been added to the dispatch list.
            </p>
          )}
          {status === 'already' && (
            <p role="status" className="mt-2.5 text-xs text-[#57534E] font-medium">
              That email address is already registered on the dispatch list.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
