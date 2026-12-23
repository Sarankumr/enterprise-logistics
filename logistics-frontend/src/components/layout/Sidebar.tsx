'use client';

import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Divider,
  Typography,
  Box,
  useTheme,
} from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import DirectionsBoatOutlinedIcon from '@mui/icons-material/DirectionsBoatOutlined';
import FlightOutlinedIcon from '@mui/icons-material/FlightOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ReceiptOutlinedIcon from '@mui/icons-material/ReceiptOutlined';
import CardMembershipOutlinedIcon from '@mui/icons-material/CardMembershipOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import HistoryToggleOffOutlinedIcon from '@mui/icons-material/HistoryToggleOffOutlined';
import { usePathname, useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useTranslation } from '../../i18n';

const DRAWER_WIDTH = 268;

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const { sidebarOpen } = useSelector((state: RootState) => state.ui);
  const { activeRole, user } = useSelector((state: RootState) => state.auth);
  const { t } = useTranslation();

  const isAdmin =
    activeRole === 'SUPER_ADMIN' ||
    activeRole === 'ADMIN' ||
    user?.roles?.includes('SUPER_ADMIN') ||
    user?.roles?.includes('ADMIN');

  const getRoleDashboardLink = () => {
    const roleSlug = (activeRole || 'customer').toLowerCase().replace(/_/g, '-');
    return `/dashboard/${roleSlug}`;
  };

  const adminNavGroup = isAdmin
    ? [
        {
          group: t('nav.administration'),
          items: [
            { label: t('nav.adminConsole'), path: '/admin', icon: <AdminPanelSettingsOutlinedIcon fontSize="small" /> },
            { label: t('nav.userManagement'), path: '/admin/users', icon: <PeopleAltOutlinedIcon fontSize="small" /> },
            { label: t('nav.vendorApprovals'), path: '/admin/vendors', icon: <VerifiedUserOutlinedIcon fontSize="small" /> },
            { label: t('nav.rolesPermissions'), path: '/admin/roles', icon: <SecurityOutlinedIcon fontSize="small" /> },
            { label: t('nav.auditLogs'), path: '/admin/audit-logs', icon: <HistoryToggleOffOutlinedIcon fontSize="small" /> },
          ],
        },
      ]
    : [];

  const navItems = [
    {
      group: t('nav.overview'),
      items: [
        { label: t('nav.roleDashboard'), path: getRoleDashboardLink(), icon: <DashboardOutlinedIcon fontSize="small" /> },
        { label: t('nav.analyticsKpis'), path: '/analytics', icon: <AssessmentOutlinedIcon fontSize="small" /> },
      ],
    },
    ...adminNavGroup,
    {
      group: t('nav.logisticsOperations'),
      items: [
        { label: t('nav.allShipments'), path: '/shipments', icon: <LocalShippingOutlinedIcon fontSize="small" /> },
        { label: t('nav.oceanContainers'), path: '/shipments?method=CONTAINER_FCL', icon: <DirectionsBoatOutlinedIcon fontSize="small" /> },
        { label: t('nav.airCargo'), path: '/shipments?method=AIR_CARGO', icon: <FlightOutlinedIcon fontSize="small" /> },
        { label: t('nav.importExport'), path: '/shipments?trade=international', icon: <PublicOutlinedIcon fontSize="small" /> },
      ],
    },
    {
      group: t('nav.procurementStock'),
      items: [
        { label: t('nav.purchaseOrders'), path: '/procurement', icon: <ShoppingCartOutlinedIcon fontSize="small" /> },
        { label: t('nav.warehouseInventory'), path: '/inventory', icon: <WarehouseOutlinedIcon fontSize="small" /> },
      ],
    },
    {
      group: t('nav.financeCompliance'),
      items: [
        { label: t('nav.documentCenter'), path: '/documents', icon: <DescriptionOutlinedIcon fontSize="small" /> },
        { label: t('nav.billingInvoices'), path: '/billing', icon: <ReceiptOutlinedIcon fontSize="small" /> },
        { label: t('nav.subscriptionPlans'), path: '/subscriptions', icon: <CardMembershipOutlinedIcon fontSize="small" /> },
      ],
    },
  ];

  return (
    <Drawer
      variant="persistent"
      open={sidebarOpen}
      sx={{
        width: sidebarOpen ? DRAWER_WIDTH : 0,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          backgroundColor: isDark ? '#0D0F1D' : '#FFFFFF',
          color: 'text.primary',
          borderRight: '1px solid',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.07)',
          backgroundImage: isDark
            ? 'radial-gradient(at 0% 0%, rgba(99, 102, 241, 0.08) 0px, transparent 65%)'
            : 'radial-gradient(at 0% 0%, rgba(79, 70, 229, 0.04) 0px, transparent 65%)',
          transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        },
      }}
    >
      <Toolbar sx={{ minHeight: 66 }} />
      <Box sx={{ overflow: 'auto', py: 2.5, px: 2 }}>
        {navItems.map((sec, idx) => (
          <Box key={sec.group} sx={{ mb: 2.5 }}>
            <Typography
              variant="caption"
              sx={{
                px: 1.5,
                py: 0.5,
                display: 'block',
                fontWeight: 800,
                color: isDark ? 'rgba(165, 180, 252, 0.75)' : '#4F46E5',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontSize: '0.65rem',
              }}
            >
              {sec.group}
            </Typography>
            <List dense disablePadding sx={{ mt: 0.75 }}>
              {sec.items.map((item) => {
                const isSelected = pathname === item.path;
                return (
                  <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemButton
                      selected={isSelected}
                      onClick={() => router.push(item.path)}
                      sx={{
                        borderRadius: 2.5,
                        py: 1.1,
                        px: 1.75,
                        color: isSelected
                          ? '#FFFFFF'
                          : isDark
                          ? '#94A3B8'
                          : '#475569',
                        backgroundColor: isSelected
                          ? isDark
                            ? 'rgba(99, 102, 241, 0.16) !important'
                            : 'rgba(79, 70, 229, 0.1) !important'
                          : 'transparent',
                        border: isSelected
                          ? isDark
                            ? '1px solid rgba(99, 102, 241, 0.35)'
                            : '1px solid rgba(79, 70, 229, 0.3)'
                          : '1px solid transparent',
                        boxShadow: isSelected && isDark
                          ? '0 0 16px rgba(99, 102, 241, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                          : 'none',
                        transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                        position: 'relative',
                        '&::before': isSelected
                          ? {
                              content: '""',
                              position: 'absolute',
                              left: 0,
                              top: '20%',
                              bottom: '20%',
                              width: 3.5,
                              borderRadius: '0 4px 4px 0',
                              background: 'linear-gradient(180deg, #818CF8 0%, #06B6D4 100%)',
                              boxShadow: '0 0 10px rgba(99, 102, 241, 0.9)',
                            }
                          : undefined,
                        '&:hover': {
                          backgroundColor: isSelected
                            ? isDark
                              ? 'rgba(99, 102, 241, 0.22) !important'
                              : 'rgba(79, 70, 229, 0.16) !important'
                            : isDark
                            ? 'rgba(99, 102, 241, 0.08)'
                            : 'rgba(79, 70, 229, 0.05)',
                          color: isDark ? '#FFFFFF' : '#0F172A',
                          transform: 'translateX(4px)',
                          '& .MuiListItemIcon-root': {
                            color: isDark ? '#A5B4FC' : '#4F46E5',
                            transform: 'scale(1.1)',
                          },
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 32,
                          color: isSelected
                            ? isDark
                              ? '#818CF8'
                              : '#4F46E5'
                            : isDark
                            ? '#64748B'
                            : '#94A3B8',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontSize: '0.84rem',
                          fontWeight: isSelected ? 800 : 500,
                          letterSpacing: '-0.01em',
                        }}
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>
            {idx < navItems.length - 1 && (
              <Divider
                sx={{
                  my: 2,
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)',
                }}
              />
            )}
          </Box>
        ))}
      </Box>
    </Drawer>
  );
};

export default Sidebar;
