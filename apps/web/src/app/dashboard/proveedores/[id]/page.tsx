'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  MoreVertical,
  Plus,
  TrendingUp,
  Receipt,
  Clock,
  Power,
} from 'lucide-react';
import { useSupplier, useDeleteSupplier, useUpdateSupplier } from '@/hooks/use-suppliers';
import { useExpenses } from '@/hooks/use-expenses';
import { useHasProfessionalPlan } from '@/hooks/use-current-plan';
import { cn, formatCurrency, formatDateShort } from '@/lib/utils';
import { SupplierExpensesCard } from '../_components/supplier-expenses-card';

function buildAddress(supplier: { address?: string | null; postalCode?: string | null; city?: string | null; province?: string | null }): string | null {
  const parts = [
    supplier.address,
    [supplier.postalCode, supplier.city].filter(Boolean).join(' '),
    supplier.province,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : null;
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="text-sm font-medium mt-0.5 break-words">{children}</div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-card px-5 py-4">
      <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', color)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold leading-tight">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-8 rounded-md" />
        <div className="space-y-1.5">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="lg:col-span-2 h-96 rounded-xl" />
      </div>
    </div>
  );
}

export default function ProveedorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const canWrite = useHasProfessionalPlan();

  const { data: supplier, isLoading: loadingSupplier, isError } = useSupplier(id);
  const { data: lastExpenseData } = useExpenses({
    supplierId: id,
    sortBy: 'date',
    sortOrder: 'desc',
    limit: 1,
  });
  const deleteMutation = useDeleteSupplier();
  const updateMutation = useUpdateSupplier();

  const lastExpense = lastExpenseData?.data[0];
  const expenseCount = supplier?.expenseCount ?? 0;

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(id);
    router.push('/dashboard/proveedores');
  };

  if (loadingSupplier) {
    return (
      <div>
        <PageSkeleton />
      </div>
    );
  }

  if (isError || !supplier) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/proveedores">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Proveedores
          </Button>
        </Link>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm text-muted-foreground">
              No se ha podido cargar la información del proveedor.
            </p>
            <Button variant="outline" className="mt-4" onClick={() => router.back()}>
              Volver
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const address = buildAddress(supplier);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Link href="/dashboard/proveedores">
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 mt-0.5">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight leading-tight">{supplier.name}</h1>
              <Badge variant={supplier.isActive ? 'default' : 'secondary'} className="shrink-0">
                {supplier.isActive ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
            {supplier.legalName && (
              <p className="text-sm text-muted-foreground mt-0.5">{supplier.legalName}</p>
            )}
            <p className="text-sm font-mono text-muted-foreground mt-0.5">{supplier.taxId}</p>
          </div>
        </div>

        {/* Actions */}
        {canWrite && (
          <div className="flex items-center gap-2 shrink-0 pl-11 sm:pl-0">
            <Link href={`/dashboard/proveedores/${id}/editar`}>
              <Button variant="outline" size="sm">
                <Edit className="h-3.5 w-3.5 mr-1.5" />
                Editar
              </Button>
            </Link>
            <Link href={`/dashboard/gastos/nuevo?supplierId=${id}`}>
              <Button size="sm">
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Nuevo gasto
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  disabled={updateMutation.isPending}
                  onSelect={() =>
                    updateMutation.mutate({ id, data: { isActive: !supplier.isActive } })
                  }
                >
                  <Power className="h-4 w-4 mr-2" />
                  {supplier.isActive ? 'Desactivar proveedor' : 'Activar proveedor'}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={() => setDeleteDialogOpen(true)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar proveedor
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={TrendingUp}
          label="Total gastado"
          value={formatCurrency(supplier.totalExpenses)}
          sub={`${expenseCount} gasto${expenseCount !== 1 ? 's' : ''}`}
          color="bg-primary/10 text-primary"
        />
        <StatCard
          icon={Receipt}
          label="Último gasto"
          value={lastExpense ? formatCurrency(Number(lastExpense.totalAmount)) : '—'}
          sub={lastExpense ? formatDateShort(lastExpense.date) : 'Sin gastos aún'}
          color="bg-secondary-50 text-secondary-600 dark:bg-secondary-950/50 dark:text-secondary-400"
        />
        <StatCard
          icon={Clock}
          label="Fecha alta"
          value={formatDateShort(supplier.createdAt)}
          sub={supplier.name}
          color="bg-muted text-muted-foreground"
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Supplier info */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Datos del proveedor</CardTitle>
                {canWrite && (
                  <Link href={`/dashboard/proveedores/${id}/editar`}>
                    <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs">
                      <Edit className="h-3 w-3" />
                      Editar
                    </Button>
                  </Link>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {supplier.email && (
                <InfoRow icon={Mail} label="Email">
                  <a href={`mailto:${supplier.email}`} className="text-primary hover:underline">
                    {supplier.email}
                  </a>
                </InfoRow>
              )}

              {supplier.phone && (
                <InfoRow icon={Phone} label="Teléfono">
                  <a href={`tel:${supplier.phone}`} className="text-primary hover:underline">
                    {supplier.phone}
                  </a>
                </InfoRow>
              )}

              {address && (
                <InfoRow icon={MapPin} label="Dirección">
                  {address}
                </InfoRow>
              )}

              {!supplier.email && !supplier.phone && !address && (
                <p className="text-sm text-muted-foreground">Sin datos de contacto.</p>
              )}

              {supplier.notes && (
                <>
                  <Separator />
                  <div className="rounded-lg bg-muted/50 px-3 py-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                      Notas
                    </p>
                    <p className="text-sm whitespace-pre-line">{supplier.notes}</p>
                  </div>
                </>
              )}

              <Separator />

              <InfoRow icon={Calendar} label="Proveedor desde">
                {formatDateShort(supplier.createdAt)}
              </InfoRow>
            </CardContent>
          </Card>
        </div>

        {/* Right: Expenses */}
        <div className="lg:col-span-2">
          <SupplierExpensesCard supplierId={id} canWrite={canWrite} />
        </div>
      </div>

      {/* Delete dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar proveedor?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará <strong>{supplier.name}</strong>{' '}
              permanentemente, pero sus gastos se conservarán.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? 'Eliminando...' : 'Sí, eliminar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
