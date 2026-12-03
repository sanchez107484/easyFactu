'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, MailX, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUnsubscribeFromEmails } from '@/hooks/use-email-preferences';
import { getErrorMessage } from '@/lib/api-client';

function StatusIcon({
  tone,
  children,
}: {
  tone: 'ok' | 'error' | 'muted';
  children: React.ReactNode;
}) {
  const tones = {
    ok: 'bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400',
    error: 'bg-destructive/10 text-destructive',
    muted: 'bg-muted text-muted-foreground',
  };
  return (
    <div
      className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${tones[tone]}`}
    >
      {children}
    </div>
  );
}

function HomeLink() {
  return (
    <Link href="/" className="mt-6 block">
      <Button variant="outline" className="w-full">
        Volver al inicio
      </Button>
    </Link>
  );
}

/**
 * Unsubscribing needs a click: mail scanners open every link in an email,
 * so doing it on page load would unsubscribe people who never asked.
 */
export function UnsubscribeCard() {
  const token = useSearchParams().get('token');
  const unsubscribe = useUnsubscribeFromEmails();

  if (!token) {
    return (
      <>
        <StatusIcon tone="muted">
          <MailX className="h-8 w-8" />
        </StatusIcon>
        <h1 className="mt-4 text-xl font-bold">Enlace incompleto</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No encontramos el código de baja en el enlace. Ábrelo de nuevo desde el correo.
        </p>
        <HomeLink />
      </>
    );
  }

  if (unsubscribe.isSuccess) {
    return (
      <>
        <StatusIcon tone="ok">
          <CheckCircle2 className="h-8 w-8" />
        </StatusIcon>
        <h1 className="mt-4 text-xl font-bold">Te has dado de baja</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No te enviaremos más correos de seguimiento. Seguirás recibiendo los correos
          imprescindibles de tu cuenta, como la recuperación de contraseña.
        </p>
        <HomeLink />
      </>
    );
  }

  if (unsubscribe.isError) {
    return (
      <>
        <StatusIcon tone="error">
          <XCircle className="h-8 w-8" />
        </StatusIcon>
        <h1 className="mt-4 text-xl font-bold">No hemos podido darte de baja</h1>
        <p className="mt-2 text-sm text-muted-foreground">{getErrorMessage(unsubscribe.error)}</p>
        <HomeLink />
      </>
    );
  }

  return (
    <>
      <StatusIcon tone="muted">
        <MailX className="h-8 w-8" />
      </StatusIcon>
      <h1 className="mt-4 text-xl font-bold">¿Dejar de recibir estos correos?</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Dejarás de recibir los correos de seguimiento y novedades. Tu cuenta sigue igual.
      </p>
      <Button
        className="mt-6 w-full"
        disabled={unsubscribe.isPending}
        onClick={() => unsubscribe.mutate(token)}
      >
        {unsubscribe.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Darme de baja
      </Button>
    </>
  );
}
