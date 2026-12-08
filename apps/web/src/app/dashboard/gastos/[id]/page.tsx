'use client';

import { useRouter, useParams } from 'next/navigation';
import { useExpense, useUpdateExpense } from '@/hooks/use-expenses';
import { useUploadExpenseAttachment } from '@/hooks/use-expense-attachments';
import { useRecurringExpense, useUpdateRecurringExpense, useCreateRecurringExpense, useDeleteRecurringExpense } from '@/hooks/use-recurring-expenses';
import { useHasProfessionalPlan } from '@/hooks/use-current-plan';
import { ExpenseForm, ExpenseFormData } from '../_components/expense-form';
import { RecurringExpenseForm } from '../recurrentes/_components/recurring-expense-form';
import { useExpenseCategories } from '@/hooks/use-expense-categories';
import { useSuppliers } from '@/hooks/use-suppliers';
import { useCustomers } from '@/hooks/use-customers';
import { UpdateRecurringExpenseInput } from '@easyfactura/shared-types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function EditarGastoPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const { data: expense, isLoading: isLoadingExpense, error: errorExpense } = useExpense(id);
  const { data: recurringExpense, isLoading: isLoadingRecurring, error: errorRecurring } = useRecurringExpense(id);
  const updateMutation = useUpdateExpense();
  const uploadMutation = useUploadExpenseAttachment();
  const createRecurringMutation = useCreateRecurringExpense();
  const deleteRecurringMutation = useDeleteRecurringExpense();
  const updateRecurringMutation = useUpdateRecurringExpense();
  const canWrite = useHasProfessionalPlan();

  const { data: categories } = useExpenseCategories();
  const { data: suppliersData } = useSuppliers({ limit: 500 });
  const { data: customersData } = useCustomers({ limit: 500 });

  const isLoading = isLoadingExpense || isLoadingRecurring;
  const hasExpenseData = expense && !errorExpense;
  const hasRecurringData = recurringExpense && !errorRecurring;

  const onSubmit = async (data: ExpenseFormData, pendingFile: File | null) => {
    // Upload first: if it fails, nothing else is modified.
    const uploaded = pendingFile
      ? await uploadMutation.mutateAsync({ file: pendingFile })
      : undefined;

    const originalIsRecurring = !!expense?.recurringExpense?.id;
    const nowIsRecurring = data.isRecurring ?? false;

    if (!originalIsRecurring && nowIsRecurring) {
      const base = Number(data.baseAmount) || 0;
      const vat = Number(data.vatRate) || 0;
      await createRecurringMutation.mutateAsync({
        description: data.description,
        categoryId: data.categoryId,
        supplierId: data.supplierId || null,
        clientId: data.clientId || null,
        baseAmount: base,
        vatRate: vat,
        totalAmount: data.totalAmount,
        frequency: data.recurringFrequency!,
        startDate: data.recurringStartDate || new Date().toISOString().split('T')[0],
        endDate: data.recurringEndDate || null,
        notes: data.notes || null,
      });
    } else if (originalIsRecurring && nowIsRecurring) {
      const recurringId = expense?.recurringExpense?.id;
      if (recurringId) {
        await updateRecurringMutation.mutateAsync({
          id: recurringId,
          data: {
            description: data.description,
            categoryId: data.categoryId,
            supplierId: data.supplierId || null,
            clientId: data.clientId || null,
            baseAmount: Number(data.baseAmount) || 0,
            vatRate: Number(data.vatRate) || 0,
            totalAmount: data.totalAmount,
            frequency: data.recurringFrequency,
            startDate: data.recurringStartDate || undefined,
            endDate: data.recurringEndDate || null,
            notes: data.notes || null,
          },
        });
      }
    } else if (originalIsRecurring && !nowIsRecurring) {
      const recurringId = expense?.recurringExpense?.id;
      if (recurringId) {
        await deleteRecurringMutation.mutateAsync(recurringId);
      }
    }

    await updateMutation.mutateAsync({
      id,
      data: {
        date: data.date,
        description: data.description,
        categoryId: data.categoryId,
        supplierId: data.supplierId || null,
        clientId: data.clientId || null,
        baseAmount: data.baseAmount,
        vatRate: data.vatRate,
        totalAmount: data.totalAmount,
        notes: data.notes || null,
        // Omitted when there is no new file: deleting an attachment already unlinks it in the API.
        attachmentId: uploaded?.id,
      },
    });
    router.push('/dashboard/gastos');
  };

  const onRecurringSubmit = async (values: UpdateRecurringExpenseInput) => {
    await updateRecurringMutation.mutateAsync({ id, data: values });
    router.push('/dashboard/gastos/recurrentes');
  };

  if (isLoading) {
    return (
      <div className="pb-10">
        <div className="flex items-center gap-3 mb-8">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="space-y-1.5">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-80" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (hasRecurringData && !hasExpenseData) {
    return (
      <RecurringExpenseForm
        recurringExpense={recurringExpense}
        categories={categories ?? []}
        suppliers={suppliersData?.data ?? []}
        customers={customersData?.data ?? []}
        onSubmit={onRecurringSubmit}
        isSubmitting={updateRecurringMutation.isPending}
        readOnly={!canWrite}
      />
    );
  }

  if (!hasExpenseData) {
    return (
      <div className="pb-10">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/dashboard/gastos">
            <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0">
              ←
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Editar gasto</h1>
        </div>
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
          <AlertCircle className="h-10 w-10 text-destructive" />
          <p className="font-semibold">No se pudo cargar el gasto</p>
          <p className="text-sm text-muted-foreground">
            Puede que haya sido eliminado o que no tengas permisos para editarlo.
          </p>
          <Link href="/dashboard/gastos">
            <Button variant="outline" className="mt-2">
              Volver a gastos
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ExpenseForm
      mode="edit"
      expense={expense}
      onSubmit={onSubmit}
      isPending={uploadMutation.isPending || updateMutation.isPending}
      readOnly={!canWrite}
    />
  );
}
