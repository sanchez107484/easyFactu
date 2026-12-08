'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Plus, Receipt } from 'lucide-react';
import { QueryExpensesInput } from '@easyfactura/shared-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ListPagination } from '@/components/common/list-pagination';
import { useExpenses } from '@/hooks/use-expenses';
import { useSortTable } from '@/hooks/use-sort-table';
import { SupplierExpensesTable } from './supplier-expenses-table';

const PAGE_SIZE = 20;

function ExpensesSkeleton() {
  return (
    <div className="divide-y">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center justify-between px-6 py-4 gap-4">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-20 hidden sm:block" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function ExpensesError() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center px-6">
      <AlertCircle className="h-5 w-5 text-destructive" />
      <p className="text-sm text-muted-foreground">No se han podido cargar los gastos.</p>
    </div>
  );
}

function ExpensesEmpty({ newExpenseHref }: { newExpenseHref: string | null }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center px-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
        <Receipt className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="text-sm font-medium">Sin gastos</p>
      <p className="text-sm text-muted-foreground mt-1">
        Este proveedor no tiene gastos registrados todavía.
      </p>
      {newExpenseHref && (
        <Link href={newExpenseHref} className="mt-4">
          <Button size="sm">
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            Registrar primer gasto
          </Button>
        </Link>
      )}
    </div>
  );
}

interface SupplierExpensesCardProps {
  supplierId: string;
  canWrite: boolean;
}

export function SupplierExpensesCard({ supplierId, canWrite }: SupplierExpensesCardProps) {
  const { sortKey, sortDir, handleSort } = useSortTable('date');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [supplierId, sortKey, sortDir]);

  const { data, isLoading, error } = useExpenses({
    supplierId,
    sortBy: sortKey as QueryExpensesInput['sortBy'],
    sortOrder: sortDir,
    page,
    limit: PAGE_SIZE,
  });

  const expenses = data?.data ?? [];
  const total = data?.meta.total ?? 0;
  const newExpenseHref = canWrite ? `/dashboard/gastos/nuevo?supplierId=${supplierId}` : null;

  const renderContent = () => {
    if (isLoading) return <ExpensesSkeleton />;
    if (error) return <ExpensesError />;
    if (expenses.length === 0) return <ExpensesEmpty newExpenseHref={newExpenseHref} />;

    return (
      <>
        <SupplierExpensesTable
          expenses={expenses}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={handleSort}
        />
        <div className="px-6 py-3">
          <ListPagination
            page={page}
            totalPages={data?.meta.totalPages ?? 1}
            totalLabel={`${total} gasto${total !== 1 ? 's' : ''}`}
            onPageChange={setPage}
          />
        </div>
      </>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Gastos</CardTitle>
          {newExpenseHref && (
            <Link href={newExpenseHref}>
              <Button size="sm" variant="outline">
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Nuevo gasto
              </Button>
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">{renderContent()}</CardContent>
    </Card>
  );
}
