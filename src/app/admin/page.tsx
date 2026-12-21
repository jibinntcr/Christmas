import React from 'react';
import { getSessionUser } from '@/lib/auth';
import { AdminConsoleApp } from '@/components/AdminConsoleApp';

export const dynamic = 'force-dynamic';

export default async function AdminPortalPage() {
  const user = await getSessionUser();
  const isAdmin = Boolean(user && user.role === 'admin' && user.email === 'admin');

  return <AdminConsoleApp initiallyAuthenticated={isAdmin} />;
}
