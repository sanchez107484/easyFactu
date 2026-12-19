import { formatAverage, formatInteger, formatMonth } from './format';
import { MonthlyBarChart } from './monthly-bar-chart';
import type { MonthlyPoint } from './types';

const USERS_COLOR = '#3b82f6';
const INVOICES_COLOR = '#10b981';
const TENANTS_COLOR = '#a855f7';

function averageInvoices({ invoices, invoicingTenants }: MonthlyPoint): string {
  return invoicingTenants > 0 ? formatAverage(invoices / invoicingTenants) : '—';
}

function MonthlyTable({ data }: { data: MonthlyPoint[] }) {
  const columns = [
    'Mes',
    'Usuarios nuevos',
    'Usuarios totales',
    'Usuarios activos',
    'Facturas',
    'Empresas que facturan',
    'Facturas por empresa',
  ];
  return (
    <details className="rounded-2xl border border-white/5 bg-gray-900 px-5 py-4">
      <summary className="cursor-pointer text-sm font-medium text-gray-300 hover:text-white">
        Ver los datos en tabla
      </summary>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-sm tabular-nums">
          <thead>
            <tr className="border-b border-gray-800 text-xs text-gray-400">
              {columns.map((column, index) => (
                <th
                  key={column}
                  className={`px-3 py-2 font-medium ${index === 0 ? 'text-left' : 'text-right'}`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60 text-right text-gray-300">
            {[...data].reverse().map((point) => (
              <tr key={point.month}>
                <td className="px-3 py-2 text-left text-white">
                  {formatMonth(point.month, 'long')}
                </td>
                <td className="px-3 py-2">{formatInteger(point.newUsers)}</td>
                <td className="px-3 py-2">{formatInteger(point.totalUsers)}</td>
                <td className="px-3 py-2">
                  {point.activeUsers === null ? 'Sin registro' : formatInteger(point.activeUsers)}
                </td>
                <td className="px-3 py-2">{formatInteger(point.invoices)}</td>
                <td className="px-3 py-2">{formatInteger(point.invoicingTenants)}</td>
                <td className="px-3 py-2">{averageInvoices(point)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function PartnerMonthlyHistory({ data }: { data: MonthlyPoint[] }) {
  const firstRecorded = data.find((point) => point.activeUsers !== null);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyBarChart
          title="Usuarios nuevos por mes"
          subtitle={`Registros en cada mes · ${formatInteger(data.at(-1)?.totalUsers ?? 0)} usuarios en total`}
          data={data}
          metric="newUsers"
          color={USERS_COLOR}
          describe={(point) => [
            `${formatInteger(point.newUsers)} usuarios nuevos`,
            `${formatInteger(point.totalUsers)} acumulados`,
          ]}
        />
        <MonthlyBarChart
          title="Usuarios activos por mes"
          subtitle={
            firstRecorded
              ? `Usuarios que entraron al menos una vez · se registra desde ${formatMonth(firstRecorded.month, 'long')}`
              : 'Usuarios que entraron al menos una vez'
          }
          data={data}
          metric="activeUsers"
          color={USERS_COLOR}
          describe={(point) => [
            point.activeUsers === null
              ? 'Aún no se registraba'
              : `${formatInteger(point.activeUsers)} usuarios activos`,
          ]}
        />
        <MonthlyBarChart
          title="Facturas emitidas por mes"
          subtitle="Según la fecha de la factura, sin borradores, proformas ni presupuestos"
          data={data}
          metric="invoices"
          color={INVOICES_COLOR}
          describe={(point) => [
            `${formatInteger(point.invoices)} facturas`,
            `${averageInvoices(point)} por empresa`,
          ]}
        />
        <MonthlyBarChart
          title="Empresas que facturan por mes"
          subtitle="Empresas con al menos una factura emitida ese mes"
          data={data}
          metric="invoicingTenants"
          color={TENANTS_COLOR}
          describe={(point) => [
            `${formatInteger(point.invoicingTenants)} empresas`,
            `${averageInvoices(point)} facturas de media`,
          ]}
        />
      </div>
      <MonthlyTable data={data} />
    </div>
  );
}
