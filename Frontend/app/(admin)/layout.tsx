import { AppLayout } from '../../src/components/layout/AppLayout';
import { ProtectedRoute } from '../../src/components/layout/ProtectedRoute';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute><AppLayout>{children}</AppLayout></ProtectedRoute>;
}
