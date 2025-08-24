import React from 'react';
import { AuthWrapper } from '@/components/auth/AuthWrapper';
import { Header } from '@/components/layout/Header';

interface AppShellProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}

export function AppShell({ children, requiredRole }: AppShellProps) {
  return (
    <AuthWrapper requiredRole={requiredRole}>
      <div className="flex min-h-screen flex-col bg-background">
        <Header />
        <main className="flex-1">
          {children}
        </main>
      </div>
    </AuthWrapper>
  );
}
