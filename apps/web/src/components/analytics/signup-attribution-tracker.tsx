'use client';

import { useEffect } from 'react';
import { captureVisitAttribution } from '@/lib/signup-attribution';

export function SignupAttributionTracker() {
  useEffect(() => {
    captureVisitAttribution();
  }, []);
  return null;
}
