import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import { ExpenseAttachmentStorageService } from '../src/modules/expense-attachments/expense-attachment-storage.service';

jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn() }));

describe('ExpenseAttachmentStorageService', () => {
  const upload = jest.fn();
  const getBucket = jest.fn();
  const createBucket = jest.fn();
  let service: ExpenseAttachmentStorageService;

  const uploadPdf = () =>
    service.upload('tenant', 'file', Buffer.from('pdf'), 'application/pdf');

  beforeEach(() => {
    jest.resetAllMocks();
    upload.mockResolvedValue({ error: null });
    createBucket.mockResolvedValue({ error: null });
    (createClient as jest.Mock).mockReturnValue({
      storage: { getBucket, createBucket, from: () => ({ upload }) },
    });
    service = new ExpenseAttachmentStorageService({ get: () => 'value' } as unknown as ConfigService);
  });

  it('creates the private bucket once when it does not exist', async () => {
    getBucket.mockResolvedValue({ data: null });

    await expect(uploadPdf()).resolves.toBe('tenant/file');
    await uploadPdf();

    expect(createBucket).toHaveBeenCalledTimes(1);
    expect(createBucket).toHaveBeenCalledWith('expense-attachments', { public: false });
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it('does not create the bucket when it already exists', async () => {
    getBucket.mockResolvedValue({ data: { id: 'expense-attachments' } });
    await uploadPdf();
    expect(createBucket).not.toHaveBeenCalled();
  });

  it('tolerates another instance creating the bucket first', async () => {
    getBucket.mockResolvedValue({ data: null });
    createBucket.mockResolvedValue({ error: new Error('The resource already exists') });
    await expect(uploadPdf()).resolves.toBe('tenant/file');
  });

  it('fails without uploading when the bucket cannot be created', async () => {
    getBucket.mockResolvedValue({ data: null });
    createBucket.mockResolvedValue({ error: new Error('Unauthorized') });
    await expect(uploadPdf()).rejects.toThrow('Unauthorized');
    expect(upload).not.toHaveBeenCalled();
  });
});
