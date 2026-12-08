import { Paperclip } from 'lucide-react';

export function AttachmentIndicator() {
  return (
    <span title="Tiene adjunto" className="inline-flex align-middle text-muted-foreground">
      <Paperclip className="h-3.5 w-3.5" aria-hidden />
      <span className="sr-only">Tiene adjunto</span>
    </span>
  );
}
