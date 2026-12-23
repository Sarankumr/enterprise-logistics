'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { UserRole } from '../../types/auth.types';
import { CustomLoader } from '../common/CustomLoader';

export interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ children, allowedRoles }) => {
  const router = useRouter();
  const { user, isAuthenticated, activeRole, loading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // Check local storage for persistent token if not in redux state yet
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (loading) {
    return <CustomLoader message="Verifying role permissions..." minHeight="80vh" />;
  }

  if (allowedRoles && activeRole && !allowedRoles.includes(activeRole) && activeRole !== 'SUPER_ADMIN') {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Access Restricted</h2>
        <p>Your current active role ({activeRole}) does not have permission to view this console.</p>
      </div>
    );
  }

  return <>{children}</>;
};

