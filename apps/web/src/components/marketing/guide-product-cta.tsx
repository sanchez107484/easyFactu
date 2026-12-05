import Link from 'next/link';
import { Sparkles } from 'lucide-react';

interface GuideProductCtaProps {
  /** What the product does for the task the guide explains. */
  message: string;
}

/**
 * Signup prompt shown right under a guide's introduction, so a visitor arriving
 * from an ad sees the product on the first screen, also on mobile.
 */
export function GuideProductCta({ message }: GuideProductCtaProps) {
  return (
    <div className="mt-8 flex max-w-2xl flex-col gap-4 rounded-2xl border border-indigo-100 bg-indigo-50 p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-base text-slate-700">
        {message} <strong>Gratis hasta el 30 de junio de 2027.</strong>
      </p>
      <Link
        href="/registro"
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-indigo-700"
      >
        <Sparkles className="h-4 w-4" />
        Empezar gratis
      </Link>
    </div>
  );
}
