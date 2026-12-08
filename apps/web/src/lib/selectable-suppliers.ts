import type { Supplier } from '@easyfactura/shared-types';

/** Active suppliers, plus the one already assigned even if it was deactivated later */
export function getSelectableSuppliers(
  suppliers: Supplier[],
  selectedId: string | null | undefined,
): Supplier[] {
  return suppliers.filter((supplier) => supplier.isActive || supplier.id === selectedId);
}
