import { HelpCircle } from 'lucide-react';
import { FORAL_REVIEWED_AT, FORAL_SOURCES, type FaqItem } from '@/lib/navarra-foral';

interface SourceLink {
  name: string;
  url: string;
}

interface ForalSourcesProps {
  sources?: ReadonlyArray<SourceLink>;
  reviewedAt?: { iso: string; label: string };
}

/** Official sources behind the Navarra fiscal guides, with the last review date. */
export function ForalSources({
  sources = Object.values(FORAL_SOURCES),
  reviewedAt = FORAL_REVIEWED_AT,
}: ForalSourcesProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
      <p className="mb-3 font-semibold text-slate-900">
        Fuentes oficiales (revisadas el <time dateTime={reviewedAt.iso}>{reviewedAt.label}</time>)
      </p>
      <ul className="space-y-2">
        {sources.map(({ name, url }) => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-dotted underline-offset-2 hover:text-red-600"
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">
        Esta guía es informativa y no sustituye el consejo de tu asesoría.
      </p>
    </div>
  );
}

export function ForalFaqList({ faqs }: { faqs: ReadonlyArray<FaqItem> }) {
  return (
    <div className="space-y-4">
      {faqs.map(({ q, a }) => (
        <div key={q} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex gap-3">
            <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <h3 className="mb-2 font-semibold text-slate-900">{q}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{a}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function JsonLdScripts({ schemas }: { schemas: ReadonlyArray<{ '@type': string }> }) {
  return (
    <>
      {schemas.map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}
