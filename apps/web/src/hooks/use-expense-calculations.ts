'use client';

import { useState, useCallback, useMemo } from 'react';
import { round2 } from '@/lib/math';
import { parseAmount } from '@/lib/parse-amount';

export interface ExpenseCalculationState {
  baseAmountRaw: string;
  totalRaw: string;
  userEnteredTotal: number | null;
  calculatedTotal: number;
  vatAmount: number;
}

export interface UseExpenseCalculationsOptions {
  initialBaseAmount?: number;
  vatRate?: number;
  initialTotalAmount?: number;
}

const formatNumber = (num: number): string =>
  num.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function useExpenseCalculations(options: UseExpenseCalculationsOptions = {}) {
  const { initialBaseAmount = 0, vatRate: currentVatRate = 21, initialTotalAmount = 0 } = options;

  const [baseAmountRaw, setBaseAmountRaw] = useState<string>(
    initialBaseAmount > 0 ? formatNumber(initialBaseAmount) : '',
  );
  const [totalRaw, setTotalRaw] = useState<string>(
    initialTotalAmount > 0 ? formatNumber(initialTotalAmount) : '',
  );
  const [userEnteredTotal, setUserEnteredTotal] = useState<number | null>(
    initialTotalAmount > 0 ? initialTotalAmount : null,
  );

  const calculateFromBase = useCallback((baseAmount: number, vatRate: number) => {
    const vatAmount = round2(baseAmount * (vatRate / 100));
    const total = round2(baseAmount + vatAmount);
    return { vatAmount, total };
  }, []);

  const calculateFromTotal = useCallback((total: number, vatRate: number) => {
    const baseAmount = round2(total / (1 + vatRate / 100));
    const vatAmount = round2(total - baseAmount);
    return { baseAmount, vatAmount };
  }, []);

  const handleBaseAmountChange = useCallback(
    (value: string, vatRate: number, setBaseAmount: (v: number) => void) => {
      setBaseAmountRaw(value);
      const num = parseAmount(value);
      if (!isNaN(num) && num >= 0) {
        setBaseAmount(num);
        const { total } = calculateFromBase(num, vatRate);
        setTotalRaw(formatNumber(total));
        setUserEnteredTotal(null);
      }
    },
    [calculateFromBase, formatNumber],
  );

  // Amounts are computed while typing, so leaving a field only normalises its text
  const handleBaseAmountBlur = useCallback(
    (setBaseAmount: (v: number, validate: boolean) => void) => {
      const num = parseAmount(baseAmountRaw);
      if (isNaN(num) || num < 0) {
        setBaseAmountRaw('');
        setTotalRaw('');
        setUserEnteredTotal(null);
        setBaseAmount(0, true);
        return;
      }
      setBaseAmountRaw(formatNumber(num));
      setBaseAmount(num, true);
    },
    [baseAmountRaw],
  );

  const handleTotalChange = useCallback(
    (value: string, vatRate: number, setBaseAmount: (v: number) => void) => {
      setTotalRaw(value);
      const num = parseAmount(value);
      if (!isNaN(num) && num >= 0) {
        const { baseAmount } = calculateFromTotal(num, vatRate);
        setBaseAmount(baseAmount);
        setBaseAmountRaw(formatNumber(baseAmount));
        setUserEnteredTotal(num);
      }
    },
    [calculateFromTotal, formatNumber],
  );

  const handleTotalBlur = useCallback(
    (setBaseAmount: (v: number, validate: boolean) => void) => {
      const num = parseAmount(totalRaw);
      if (isNaN(num) || num < 0) {
        setTotalRaw('');
        setBaseAmountRaw('');
        setUserEnteredTotal(null);
        setBaseAmount(0, true);
        return;
      }
      setTotalRaw(formatNumber(num));
      setBaseAmount(parseAmount(baseAmountRaw) || 0, true);
    },
    [totalRaw, baseAmountRaw],
  );

  const initializeFromExpense = useCallback(
    (baseAmount: number, totalAmount: number) => {
      setBaseAmountRaw(baseAmount > 0 ? formatNumber(baseAmount) : '');
      setTotalRaw(totalAmount > 0 ? formatNumber(totalAmount) : '');
      setUserEnteredTotal(totalAmount > 0 ? totalAmount : null);
    },
    [formatNumber],
  );

  const reset = useCallback(() => {
    setBaseAmountRaw('');
    setTotalRaw('');
    setUserEnteredTotal(null);
  }, []);

  const computed = useMemo(() => {
    const baseAmount = parseAmount(baseAmountRaw) || 0;
    const vatAmount = round2(baseAmount * (currentVatRate / 100));
    const calculatedTotal = round2(baseAmount + vatAmount);
    return {
      baseAmount,
      vatAmount,
      calculatedTotal,
      total: userEnteredTotal ?? calculatedTotal,
      displayTotal: userEnteredTotal ?? calculatedTotal,
    };
  }, [baseAmountRaw, currentVatRate, userEnteredTotal]);

  return {
    baseAmountRaw,
    totalRaw,
    userEnteredTotal,
    setBaseAmountRaw,
    setTotalRaw,
    setUserEnteredTotal,
    handleBaseAmountChange,
    handleBaseAmountBlur,
    handleTotalChange,
    handleTotalBlur,
    initializeFromExpense,
    reset,
    formatNumber,
    computed,
  };
}
