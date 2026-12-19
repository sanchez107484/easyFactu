'use client';

import type { ReactNode } from 'react';
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { formatInteger, formatMonth } from './format';
import type { MonthlyPoint } from './types';

type MonthlyMetric = 'newUsers' | 'activeUsers' | 'invoices' | 'invoicingTenants';

interface MonthlyBarChartProps {
  title: string;
  subtitle: string;
  data: MonthlyPoint[];
  metric: MonthlyMetric;
  color: string;
  /** Extra lines for the tooltip of a month. */
  describe: (point: MonthlyPoint) => string[];
  emptyMessage?: string;
}

interface MonthTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: MonthlyPoint }>;
  currentMonth?: string;
  describe: MonthlyBarChartProps['describe'];
}

function MonthTooltip({ active, payload, currentMonth, describe }: MonthTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-gray-800 px-3 py-2 text-xs text-gray-300 shadow-lg">
      <p className="mb-1 font-semibold text-white">
        {formatMonth(point.month, 'long')}
        {point.month === currentMonth && ' (en curso)'}
      </p>
      {describe(point).map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/5 bg-gray-900 p-5">
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="mb-4 text-xs text-gray-400">{subtitle}</p>
      {children}
    </div>
  );
}

/** One bar per month with its value on top. The month in progress is drawn lighter. */
export function MonthlyBarChart({
  title,
  subtitle,
  data,
  metric,
  color,
  describe,
  emptyMessage = 'Todavía no hay datos',
}: MonthlyBarChartProps) {
  const currentMonth = data.at(-1)?.month;

  if (!data.some((point) => point[metric])) {
    return (
      <ChartCard title={title} subtitle={subtitle}>
        <p className="flex h-56 items-center justify-center text-sm text-gray-400">
          {emptyMessage}
        </p>
      </ChartCard>
    );
  }

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="month"
              tickFormatter={(month: string) => formatMonth(month)}
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              tickLine={false}
              axisLine={{ stroke: '#374151' }}
            />
            <Tooltip
              cursor={{ fill: '#ffffff', opacity: 0.05 }}
              content={<MonthTooltip currentMonth={currentMonth} describe={describe} />}
            />
            <Bar dataKey={metric} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {data.map((point) => (
                <Cell
                  key={point.month}
                  fill={color}
                  fillOpacity={point.month === currentMonth ? 0.55 : 1}
                />
              ))}
              <LabelList
                dataKey={metric}
                position="top"
                formatter={(value: number | null) => (value === null ? '' : formatInteger(value))}
                style={{ fill: '#e5e7eb', fontSize: 11, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
