import Link from 'next/link';
import { Expense } from '@easyfactura/shared-types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SortableHeader } from '@/components/common/sortable-header';
import type { SortDir } from '@/hooks/use-sort-table';
import { formatCurrency, formatDateShort } from '@/lib/utils';

interface SupplierExpensesTableProps {
  expenses: Expense[];
  sortKey: string;
  sortDir: SortDir;
  onSort: (key: string) => void;
}

export function SupplierExpensesTable({
  expenses,
  sortKey,
  sortDir,
  onSort,
}: SupplierExpensesTableProps) {
  const sortProps = { currentKey: sortKey, direction: sortDir, onSort };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="border-b bg-muted/40">
          <tr className="text-xs">
            <SortableHeader label="Fecha" sortKey="date" className="px-6" {...sortProps} />
            <SortableHeader
              label="Descripción"
              sortKey="description"
              className="hidden sm:table-cell"
              {...sortProps}
            />
            <SortableHeader
              label="Categoría"
              sortKey="category"
              className="hidden md:table-cell"
              {...sortProps}
            />
            <SortableHeader label="Total" sortKey="totalAmount" align="right" {...sortProps} />
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y">
          {expenses.map((expense) => (
            <tr key={expense.id} className="hover:bg-muted/30 transition-colors group">
              <td className="px-6 py-3">
                <span className="text-sm font-medium font-mono">
                  {formatDateShort(expense.date)}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-muted-foreground hidden sm:table-cell">
                <span className="truncate max-w-[200px] block">{expense.description}</span>
              </td>
              <td className="px-4 py-3 hidden md:table-cell">
                {expense.category && (
                  <Badge variant="secondary" className="text-xs">
                    {expense.category.name}
                  </Badge>
                )}
              </td>
              <td className="px-4 py-3 text-right text-sm font-semibold tabular-nums">
                {formatCurrency(expense.totalAmount)}
              </td>
              <td className="px-4 py-3 text-right">
                <Link href={`/dashboard/gastos/${expense.id}`}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                  >
                    Ver
                  </Button>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
