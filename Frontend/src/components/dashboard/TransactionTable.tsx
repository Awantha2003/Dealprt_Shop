import React from 'react';
import { SlidersHorizontalIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { DetailsButton } from '../ui/StatCard';
import { transactions, type TransactionStatus } from '../../data/dashboard';
import { formatCurrency } from '../../utils/format';
import { cn } from '../../utils/cn';

const DOT: Record<TransactionStatus, string> = {
  Paid: 'bg-success',
  Pending: 'bg-pending',
  Cancelled: 'bg-danger'
};

const TEXT: Record<TransactionStatus, string> = {
  Paid: 'text-cyprus',
  Pending: 'text-cyprus',
  Cancelled: 'text-danger'
};

export function TransactionTable() {
  return (
    <Card className="flex h-full flex-col p-4 sm:p-5" as="section" aria-labelledby="transactions-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="transactions-heading" className="text-base font-bold text-cyprus">
          Transaction
        </h2>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-ocean px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#43946A]">
          
          Filter
          <SlidersHorizontalIcon className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="dp-scroll mt-4 flex-1 overflow-x-auto">
        <table className="mobile-list-table w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="text-xs font-semibold text-muted">
              <th scope="col" className="pb-3 pr-4 font-semibold">No</th>
              <th scope="col" className="pb-3 pr-4 font-semibold">Id Customer</th>
              <th scope="col" className="pb-3 pr-4 font-semibold">Order Date</th>
              <th scope="col" className="pb-3 pr-4 font-semibold">Status</th>
              <th scope="col" className="pb-3 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((row) =>
            <tr key={`${row.no}-${row.customerId}`} className="align-middle">
                <td className="py-3 pr-4 text-muted">{row.no}.</td>
                <td className="py-3 pr-4 font-semibold text-cyprus">{row.customerId}</td>
                <td className="py-3 pr-4 text-muted">{row.orderDate}</td>
                <td className="py-3 pr-4">
                  <span className={cn('inline-flex items-center gap-2 text-sm font-medium', TEXT[row.status])}>
                    <span className={cn('h-2 w-2 rounded-full', DOT[row.status])} aria-hidden />
                    {row.status}
                  </span>
                </td>
                <td className="py-3 text-right font-semibold text-cyprus">
                  {formatCurrency(row.amount)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex justify-end">
        <DetailsButton />
      </div>
    </Card>);

}
