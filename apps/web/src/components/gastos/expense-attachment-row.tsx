'use client';

import { useState } from 'react';
import { Eye } from 'lucide-react';
import { ExpenseAttachment } from '@easyfactura/shared-types';
import { Button } from '@/components/ui/button';
import { formatFileSize } from '@/lib/image-compression';
import { AttachmentThumbnail } from './attachment-thumbnail';
import { AttachmentViewerDialog } from './attachment-viewer-dialog';

interface ExpenseAttachmentRowProps {
  attachment: Pick<ExpenseAttachment, 'id' | 'fileName' | 'mimeType' | 'size'>;
  /** Extra actions shown next to the "Ver" button. */
  children?: React.ReactNode;
}

export function ExpenseAttachmentRow({ attachment, children }: ExpenseAttachmentRowProps) {
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const openViewer = () => setIsViewerOpen(true);

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-lg border bg-muted/30 px-4 py-3">
      <AttachmentThumbnail attachment={attachment} onClick={openViewer} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{attachment.fileName}</p>
        <p className="text-xs text-muted-foreground">{formatFileSize(attachment.size)}</p>
      </div>
      <div className="flex w-full items-center justify-end gap-1 sm:w-auto">
        <Button type="button" variant="outline" size="sm" className="h-8" onClick={openViewer}>
          <Eye className="mr-1.5 h-4 w-4" />
          Ver
        </Button>
        {children}
      </div>
      <AttachmentViewerDialog
        attachment={attachment}
        open={isViewerOpen}
        onOpenChange={setIsViewerOpen}
      />
    </div>
  );
}
