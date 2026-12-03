import { apiClient } from '../api-client';
import { unwrapApiResponse, ApiResponse } from '../api-response';

export const emailPreferencesApi = {
  /** Public: the signed token from the email link identifies the user. */
  unsubscribe: (token: string): Promise<{ message: string }> =>
    apiClient
      .post<ApiResponse<{ message: string }>>('/email-preferences/unsubscribe', { token })
      .then(unwrapApiResponse),
};
