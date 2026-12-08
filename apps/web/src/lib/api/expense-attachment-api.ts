import { apiClient } from '../api-client';
import { unwrapApiResponse, ApiResponse } from '../api-response';
import { ExpenseAttachment } from '@easyfactura/shared-types';

export interface UploadAttachmentInput {
  file: File;
  expenseId?: string;
}

export const expenseAttachmentApi = {
  async upload(input: UploadAttachmentInput): Promise<ExpenseAttachment> {
    const formData = new FormData();
    formData.append('file', input.file);
    if (input.expenseId) {
      formData.append('expenseId', input.expenseId);
    }

    const response = await apiClient.post<ApiResponse<ExpenseAttachment>>('/expense-attachments', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrapApiResponse(response);
  },

  async download(id: string): Promise<Blob> {
    const response = await apiClient.get<Blob>(`/expense-attachments/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/expense-attachments/${id}`);
  },
};
