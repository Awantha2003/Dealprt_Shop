import React from 'react';
import { StatCard } from '../components/ui/StatCard';
import { WeeklyReport } from '../components/dashboard/WeeklyReport';
import { UsersInsight } from '../components/dashboard/UsersInsight';
import { TopProducts } from '../components/dashboard/TopProducts';
import { BestSellingProducts } from '../components/dashboard/BestSellingProducts';
import { TransactionTable } from '../components/dashboard/TransactionTable';
import { AddNewProductPanel } from '../components/dashboard/AddNewProductPanel';
import { summaryCards } from '../data/dashboard';

export function DashboardPage() {
  const { totalSales, totalOrders, pendingCancelled } = summaryCards;

  return (
    <div className="space-y-4 md:space-y-5">
      {/* A. Summary cards */}
      <div className="mobile-snap-row grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
        <StatCard
          title={totalSales.title}
          period={totalSales.period}
          value={totalSales.value}
          valueLabel={totalSales.valueLabel}
          change={{ value: totalSales.change, direction: 'up' }}
          previous={{ label: totalSales.previous, value: totalSales.previousValue }} />
        
        <StatCard
          title={totalOrders.title}
          period={totalOrders.period}
          value={totalOrders.value}
          valueLabel={totalOrders.valueLabel}
          change={{ value: totalOrders.change, direction: 'up' }}
          previous={{ label: totalOrders.previous, value: totalOrders.previousValue }} />
        
        <StatCard
          title={pendingCancelled.title}
          period={pendingCancelled.period}
          split={{
            pending: {
              label: 'Pending',
              value: pendingCancelled.pending,
              sub: pendingCancelled.pendingSub
            },
            cancelled: {
              label: 'Canceled',
              value: pendingCancelled.cancelled,
              change: pendingCancelled.cancelledChange
            }
          }} />
        
      </div>

      {/* B. Weekly report + visitor insight */}
      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <WeeklyReport />
        </div>
        <UsersInsight />
      </div>

      {/* C. Transactions + D. Top products */}
      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <TransactionTable />
        </div>
        <TopProducts />
      </div>

      {/* E. Best-selling products + quick add */}
      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <BestSellingProducts />
        </div>
        <AddNewProductPanel />
      </div>
    </div>);

}

export default DashboardPage;
