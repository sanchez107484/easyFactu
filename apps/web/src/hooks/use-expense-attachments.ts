'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { expenseAttachmentApi, UploadAttachmentInput } from '@/lib/api/expense-attachment-api';
import { getApiErrorMessage } from '@/lib/api-error';
import { triggerBlobDownload } from '@/lib/blob-download';
import { compressImage } from '@/lib/image-compression';

/** Keep in sync with the API limit. Vercel rejects request bodies over 4.5MB. */
export const MAX_ATTACHMENT_SIZE_MB = 4;

async function uploadAttachment(input: UploadAttachmentInput) {
  const { file } = await compressImage(input.file);
  if (file.size > MAX_ATTACHMENT_SIZE_MB * 1024 * 1024) {
    throw new Error(`El archivo no puede superar los ${MAX_ATTACHMENT_SIZE_MB}MB`);
  }
  return expenseAttachmentApi.upload({ ...input, file });
}

export function useUploadExpenseAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadAttachment,
    onSuccess: (_attachment, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', 'list'] });
      if (variables.expenseId) {
        queryClient.invalidateQueries({ queryKey: ['expenses', 'detail', variables.expenseId] });
      }
      toast.success('Adjunto subido correctamente');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}

/** File contents never change for a given id, so they are fetched once and shared by thumbnail and viewer. */
export function useExpenseAttachmentFile(id: string, enabled: boolean) {
  return useQuery({
    queryKey: ['expense-attachments', 'file', id],
    queryFn: () => expenseAttachmentApi.download(id),
    enabled,
    staleTime: Infinity,
  });
}

export function useDownloadExpenseAttachment() {
  return useMutation({
    mutationFn: async ({ id, fileName }: { id: string; fileName: string }) => {
      triggerBlobDownload(await expenseAttachmentApi.download(id), fileName);
    },
    onError: () => {
      toast.error('No se pudo descargar el adjunto');
    },
  });
}

export function useDeleteExpenseAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => expenseAttachmentApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses', 'list'] });
      // Mark stale without refetching: a refetch would reset amounts being edited in the form.
      queryClient.invalidateQueries({ queryKey: ['expenses', 'detail'], refetchType: 'none' });
      toast.success('Adjunto eliminado correctamente');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error));
    },
  });
}
