import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { brandConfig } from '@easyfactura/brand-config';
import { UnsubscribeCard } from './unsubscribe-card';

export const metadata: Metadata = {
  title: 'Darse de baja de los correos',
  robots: { index: false, follow: false },
};

export default function BajaCorreosPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-indigo-50/40 to-background px-4 py-12 dark:from-indigo-950/20">
      <div className="mb-8">
        <Link href="/">
          <Image
            src={brandConfig.logos.main}
            alt={brandConfig.app.name}
            width={180}
            height={50}
            className="object-contain"
            style={{ width: 'auto', height: '44px' }}
          />
        </Link>
      </div>
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
        <Suspense fallback={<Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />}>
          <UnsubscribeCard />
        </Suspense>
      </div>
    </div>
  );
}
