import { redirect } from 'next/navigation';

/**
 * Dashboard redirect
 *
 * This page redirects to /today for backwards compatibility.
 * The actual Today view is at /today.
 */
export default function DashboardPage() {
  redirect('/today');
}
