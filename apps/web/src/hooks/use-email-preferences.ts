import { useMutation } from '@tanstack/react-query';
import { emailPreferencesApi } from '@/lib/api/email-preferences-api';

export function useUnsubscribeFromEmails() {
  return useMutation({ mutationFn: emailPreferencesApi.unsubscribe });
}
