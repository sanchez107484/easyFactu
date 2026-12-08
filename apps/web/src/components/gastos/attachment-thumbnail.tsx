'use client';

import { FileText, ImageIcon } from 'lucide-react';
import { ExpenseAttachment } from '@easyfactura/shared-types';
import { useExpenseAttachmentFile } from '@/hooks/use-expense-attachments';
import { useObjectUrl } from '@/hooks/use-object-url';

interface AttachmentThumbnailProps {
  attachment: Pick<ExpenseAttachment, 'id' | 'fileName' | 'mimeType'>;
  onClick: () => void;
}

export function AttachmentThumbnail({ attachment, onClick }: AttachmentThumbnailProps) {
  const isImage = attachment.mimeType.startsWith('image/');
  const { data: file } = useExpenseAttachmentFile(attachment.id, isImage);
  const imageUrl = useObjectUrl(isImage ? file : undefined);
  const Icon = isImage ? ImageIcon : FileText;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ver ${attachment.fileName}`}
      className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-primary/10 transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- private blob, next/image cannot optimize it
        <img src={imageUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <Icon className="h-5 w-5 text-primary" />
      )}
    </button>
  );
}
