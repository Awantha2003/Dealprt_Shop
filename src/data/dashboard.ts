/**
 * Seeded, non-product dashboard metrics.
 *
 * The assessment allows the summary cards, weekly report, visitor insight and
 * transaction table to use static/seeded values. Product-driven widgets (Top
 * Products, Best-Selling Products and the Add New Product panel) come from the
 * API instead — see `services/products.service.ts`.
 */

export interface WeeklyPoint {
  day: string;
  thisWeek: number;
  lastWeek: number;
}

export const weeklyChart: WeeklyPoint[] = [
{ day: 'Sun', thisWeek: 12400, lastWeek: 10200 },
{ day: 'Mon', thisWeek: 25600, lastWeek: 19050 },
{ day: 'Tue', thisWeek: 25800, lastWeek: 24300 },
{ day: 'Wed', thisWeek: 14000, lastWeek: 16800 },
{ day: 'Thu', thisWeek: 33200, lastWeek: 24600 },
{ day: 'Fri', thisWeek: 21800, lastWeek: 20400 },
{ day: 'Sat', thisWeek: 29100, lastWeek: 25900 }];


export interface WeeklyStat {
  label: string;
  value: string;
  tone?: 'default' | 'danger';
}

export const weeklyStats: WeeklyStat[] = [
{ label: 'Customers', value: '52k' },
{ label: 'Total Products', value: '3.5k' },
{ label: 'Stock Products', value: '2.5k' },
{ label: 'Out of Stock', value: '0.5k', tone: 'danger' },
{ label: 'Revenue', value: '250k' }];


export const summaryCards = {
  totalSales: {
    title: 'Total Sales',
    period: 'Last 7 days',
    value: '$350K',
    valueLabel: 'Sales',
    change: '10.4%',
    previous: 'Previous 7days',
    previousValue: '($235)'
  },
  totalOrders: {
    title: 'Total Orders',
    period: 'Last 7 days',
    value: '10.7K',
    valueLabel: 'order',
    change: '14.4%',
    previous: 'Previous 7days',
    previousValue: '(7.6k)'
  },
  pendingCancelled: {
    title: 'Pending & Canceled',
    period: 'Last 7 days',
    pending: '509',
    pendingSub: 'user 204',
    cancelled: '94',
    cancelledChange: '14.4%'
  }
};

/** Live-visitor sparkline — one bar per minute for the last 30 minutes. */
export const usersInsight = {
  total: '21.5K',
  perMinute: [
  18, 30, 12, 26, 22, 34, 16, 24, 20, 31, 14, 27, 19, 23, 29, 13, 25, 21, 33, 17, 28, 20, 30, 15, 24,
  26, 32, 18, 22, 27]

};

export interface CountrySales {
  country: string;
  flag: string;
  value: string;
  change: string;
  direction: 'up' | 'down';
  progress: number;
}

export const salesByCountry: CountrySales[] = [
{ country: 'US', flag: '🇺🇸', value: '30k', change: '25.8%', direction: 'up', progress: 82 },
{ country: 'Brazil', flag: '🇧🇷', value: '30k', change: '15.8%', direction: 'down', progress: 68 },
{ country: 'Australia', flag: '🇦🇺', value: '25k', change: '35.8%', direction: 'up', progress: 54 }];


export type TransactionStatus = 'Paid' | 'Pending' | 'Cancelled';

export interface TransactionRow {
  no: number;
  customerId: string;
  orderDate: string;
  status: TransactionStatus;
  amount: number;
}

export const transactions: TransactionRow[] = [
{ no: 1, customerId: '#6545', orderDate: '01 Oct | 11:29 am', status: 'Paid', amount: 64 },
{ no: 2, customerId: '#5412', orderDate: '01 Oct | 11:29 am', status: 'Pending', amount: 557 },
{ no: 3, customerId: '#6622', orderDate: '01 Oct | 11:29 am', status: 'Paid', amount: 156 },
{ no: 4, customerId: '#6462', orderDate: '01 Oct | 11:29 am', status: 'Paid', amount: 265 },
{ no: 5, customerId: '#6462', orderDate: '01 Oct | 11:29 am', status: 'Cancelled', amount: 265 }];