'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { CustomLoader } from '../../../components/common';

export default function DashboardRedirect() {
  const router = useRouter();
  const { activeRole, isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    const storedRole = typeof window !== 'undefined' ? localStorage.getItem('activeRole') : null;

    if (!token && !isAuthenticated) {
      router.replace('/login');
      return;
    }

    const targetRole = (activeRole || storedRole || 'CUSTOMER')
      .toLowerCase()
      .replace(/_/g, '-');

    router.replace(`/dashboard/${targetRole}`);
  }, [activeRole, isAuthenticated, router]);

  return <CustomLoader message="Redirecting to your role workspace..." minHeight="80vh" />;
}

