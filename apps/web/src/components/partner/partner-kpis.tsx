import type { ElementType } from 'react';
import { Building2, FileText, Rocket, UserCheck, UserPlus } from 'lucide-react';
import { formatInteger, percentage } from './format';
import type { PartnerStats, PeriodComparison } from './types';

interface KpiCardProps {
  icon: ElementType;
  label: string;
  value: string;
  detail: string;
  change?: { difference: number; text: string };
}

function changeColor(difference: number): string {
  if (difference === 0) return 'text-gray-400';
  return difference > 0 ? 'text-emerald-400' : 'text-red-400';
}

function KpiCard({ icon: Icon, label, value, detail, change }: KpiCardProps) {
  return (
    <div className="rounded-2xl border border-white/5 bg-gray-900 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-gray-400">{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-gray-500" aria-hidden />
      </div>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
      {change && (
        <p className={`mt-1 text-sm font-semibold ${changeColor(change.difference)}`}>
          {change.text}
        </p>
      )}
      <p className="mt-1 text-xs text-gray-400">{detail}</p>
    </div>
  );
}

function arrow(difference: number): string {
  if (difference === 0) return '=';
  return difference > 0 ? '▲' : '▼';
}

function describeChange({ current, previous }: PeriodComparison) {
  const difference = current - previous;
  if (difference === 0) return { difference, text: '= sin cambios' };
  const relative = previous > 0 ? ` (${Math.abs(percentage(difference, previous))} %)` : '';
  const amount = formatInteger(Math.abs(difference));
  return {
    difference,
    text: `${arrow(difference)} ${amount} ${difference > 0 ? 'más' : 'menos'}${relative}`,
  };
}

function describeActivation({ current, previous }: PartnerStats['activation']) {
  if (current.total === 0 || previous.total === 0) return undefined;
  const difference =
    percentage(current.activated, current.total) - percentage(previous.activated, previous.total);
  return {
    difference,
    text:
      difference === 0
        ? '= sin cambios'
        : `${arrow(difference)} ${Math.abs(difference)} puntos frente a los 30 días previos`,
  };
}

export function PartnerKpis({ stats }: { stats: PartnerStats }) {
  const { toDate, activation, users } = stats;
  const comparison = (metric: PeriodComparison) =>
    `${formatInteger(metric.previous)} en los mismos días del mes anterior`;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <KpiCard
        icon={UserPlus}
        label="Usuarios nuevos este mes"
        value={formatInteger(toDate.newUsers.current)}
        change={describeChange(toDate.newUsers)}
        detail={comparison(toDate.newUsers)}
      />
      <KpiCard
        icon={UserCheck}
        label="Usuarios activos (30 días)"
        value={formatInteger(users.active)}
        detail={`${percentage(users.active, users.total)} % de ${formatInteger(users.total)} usuarios`}
      />
      <KpiCard
        icon={Building2}
        label="Empresas que facturan este mes"
        value={formatInteger(toDate.invoicingTenants.current)}
        change={describeChange(toDate.invoicingTenants)}
        detail={comparison(toDate.invoicingTenants)}
      />
      <KpiCard
        icon={FileText}
        label="Facturas emitidas este mes"
        value={formatInteger(toDate.invoices.current)}
        change={describeChange(toDate.invoices)}
        detail={comparison(toDate.invoices)}
      />
      <KpiCard
        icon={Rocket}
        label="Activación de altas"
        value={
          activation.current.total > 0
            ? `${percentage(activation.current.activated, activation.current.total)} %`
            : '—'
        }
        change={describeActivation(activation)}
        detail={`${formatInteger(activation.current.activated)} de ${formatInteger(activation.current.total)} empresas (altas de hace 30-60 días) facturaron en sus primeros 30 días`}
      />
    </div>
  );
}
