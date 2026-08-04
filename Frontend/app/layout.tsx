import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { AuthProvider } from '../src/contexts/AuthContext';
import '../src/index.css';

export const metadata: Metadata = {
  title: 'DEALPORT Admin Dashboard',
  description: 'DEALPORT product administration dashboard',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
