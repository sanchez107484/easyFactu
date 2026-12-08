'use client';

import { AlertCircle, Download, ExternalLink, FileText, Loader2 } from 'lucide-react';
import { ExpenseAttachment } from '@easyfactura/shared-types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useExpenseAttachmentFile } from '@/hooks/use-expense-attachments';
import { useObjectUrl } from '@/hooks/use-object-url';
import { triggerBlobDownload } from '@/lib/blob-download';

type ViewableAttachment = Pick<ExpenseAttachment, 'id' | 'fileName' | 'mimeType'>;

interface AttachmentViewerDialogProps {
  attachment: ViewableAttachment;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Mobile browsers either cannot embed PDFs or only show their first page. */
function canEmbedPdf(): boolean {
  return navigator.pdfViewerEnabled !== false && !window.matchMedia('(pointer: coarse)').matches;
}

function AttachmentContent({ attachment, url }: { attachment: ViewableAttachment; url: string }) {
  if (attachment.mimeType.startsWith('image/')) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- private blob, next/image cannot optimize it
      <img src={url} alt={attachment.fileName} className="max-h-full max-w-full object-contain" />
    );
  }

  if (canEmbedPdf()) {
    return <iframe src={url} title={attachment.fileName} className="h-full w-full" />;
  }

  return (
    <div className="flex flex-col items-center gap-3 p-6 text-center">
      <FileText className="h-10 w-10 text-primary" />
      <p className="text-sm text-muted-foreground">
        Este dispositivo no puede mostrar el PDF aquí. Ábrelo en una pestaña nueva.
      </p>
    </div>
  );
}

function AttachmentLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 p-6 text-center">
      <AlertCircle className="h-8 w-8 text-destructive" />
      <p className="text-sm">No se pudo cargar el archivo</p>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  );
}

export function AttachmentViewerDialog({
  attachment,
  open,
  onOpenChange,
}: AttachmentViewerDialogProps) {
  const { data: file, isError, refetch } = useExpenseAttachmentFile(attachment.id, open);
  const url = useObjectUrl(open ? file : undefined);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[90vh] max-w-4xl flex-col">
        <DialogHeader className="pr-8">
          <DialogTitle className="truncate leading-normal">{attachment.fileName}</DialogTitle>
          <DialogDescription className="sr-only">Vista previa del adjunto del gasto</DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-md border bg-muted/30">
          {url ? (
            <AttachmentContent attachment={attachment} url={url} />
          ) : isError ? (
            <AttachmentLoadError onRetry={() => void refetch()} />
          ) : (
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Cargando" />
          )}
        </div>

        {file && url && (
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" asChild>
              <a href={url} target="_blank" rel="noopener">
                <ExternalLink className="mr-2 h-4 w-4" />
                Abrir en pestaña nueva
              </a>
            </Button>
            <Button type="button" onClick={() => triggerBlobDownload(file, attachment.fileName)}>
              <Download className="mr-2 h-4 w-4" />
              Descargar
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
