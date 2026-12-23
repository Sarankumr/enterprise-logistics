'use client';

import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Chip,
  Divider,
  ListItemIcon,
  Tooltip,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import HubIcon from '@mui/icons-material/Hub';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { toggleSidebar, toggleThemeMode } from '../../store/slices/uiSlice';
import { logout, setActiveRole } from '../../store/slices/authSlice';
import { UserRole } from '../../types/auth.types';
import { useRouter } from 'next/navigation';
import { LanguageSelector } from '../common/LanguageSelector';
import { useTranslation } from '../../i18n';

export const Header: React.FC = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const { user, activeRole } = useSelector((state: RootState) => state.auth);
  const { themeMode } = useSelector((state: RootState) => state.ui);
  const { t } = useTranslation();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [roleMenuAnchor, setRoleMenuAnchor] = useState<null | HTMLElement>(null);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleRoleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setRoleMenuAnchor(event.currentTarget);
  };

  const handleRoleChange = (role: UserRole) => {
    dispatch(setActiveRole(role));
    setRoleMenuAnchor(null);
    handleProfileMenuClose();
    router.push(`/dashboard/${role.toLowerCase().replace(/_/g, '-')}`);
  };

  const handleLogout = () => {
    handleProfileMenuClose();
    dispatch(logout());
    router.push('/login');
  };

  const availableRoles = user?.roles || ['CUSTOMER'];

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        backgroundColor: isDark ? 'rgba(9, 10, 16, 0.85)' : 'rgba(248, 250, 252, 0.85)',
        backdropFilter: 'blur(24px)',
        color: 'text.primary',
        borderBottom: '1px solid',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
        boxShadow: isDark
          ? '0 4px 30px rgba(0, 0, 0, 0.6), inset 0 -1px 0 rgba(255, 255, 255, 0.03)'
          : '0 2px 10px rgba(15, 23, 42, 0.03)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 3 }, minHeight: 66 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => dispatch(toggleSidebar())}
            sx={{
              borderRadius: 2.5,
              p: 0.9,
              transition: 'all 0.2s ease',
              border: '1px solid transparent',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : 'rgba(79, 70, 229, 0.08)',
                borderColor: isDark ? 'rgba(99, 102, 241, 0.25)' : 'rgba(79, 70, 229, 0.2)',
                transform: 'scale(1.05)',
              },
            }}
          >
            <MenuIcon sx={{ fontSize: 22, color: isDark ? '#A5B4FC' : 'text.primary' }} />
          </IconButton>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
              '&:hover': { transform: 'scale(1.02)' },
            }}
            onClick={() => router.push('/dashboard')}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #06B6D4 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: isDark
                  ? '0 0 25px rgba(99, 102, 241, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
                  : '0 4px 14px rgba(79, 70, 229, 0.35)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                animation: 'floatSlow 4s ease-in-out infinite',
              }}
            >
              <HubIcon sx={{ fontSize: 22, color: '#FFFFFF' }} />
            </Box>
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: 900,
                letterSpacing: '0.04em',
                color: 'text.primary',
                display: { xs: 'none', sm: 'block' },
                fontSize: '1.2rem',
                textTransform: 'uppercase',
              }}
            >
              LOGIX
              <Box
                component="span"
                sx={{
                  background: 'linear-gradient(135deg, #818CF8 0%, #22D3EE 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  ml: 0.6,
                  fontWeight: 900,
                  textShadow: isDark ? '0 0 25px rgba(99, 102, 241, 0.4)' : 'none',
                }}
              >
                NEXUS
              </Box>
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {/* Active Role Selector Pill */}
          <Chip
            icon={
              <SwapHorizIcon
                sx={{
                  fontSize: 16,
                  color: (isDark ? '#A5B4FC' : '#4F46E5') + ' !important',
                }}
              />
            }
            label={`${activeRole?.replace(/_/g, ' ') || 'CUSTOMER'}`}
            onClick={handleRoleMenuOpen}
            size="small"
            sx={{
              fontWeight: 800,
              cursor: 'pointer',
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : 'rgba(79, 70, 229, 0.08)',
              color: isDark ? '#C7D2FE' : '#4F46E5',
              border: '1px solid',
              borderColor: isDark ? 'rgba(99, 102, 241, 0.28)' : 'rgba(79, 70, 229, 0.2)',
              borderRadius: 2.5,
              px: 0.75,
              py: 2,
              fontSize: '0.78rem',
              letterSpacing: '0.04em',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: isDark ? '0 0 16px rgba(99, 102, 241, 0.15)' : 'none',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.22)' : 'rgba(79, 70, 229, 0.14)',
                borderColor: isDark ? '#818CF8' : '#4F46E5',
                transform: 'translateY(-2px)',
                boxShadow: isDark ? '0 0 20px rgba(99, 102, 241, 0.35)' : '0 2px 8px rgba(79, 70, 229, 0.15)',
              },
            }}
          />

          <Menu
            anchorEl={roleMenuAnchor}
            open={Boolean(roleMenuAnchor)}
            onClose={() => setRoleMenuAnchor(null)}
            PaperProps={{
              sx: {
                borderRadius: 3,
                mt: 1,
                minWidth: 210,
                p: 0.75,
              },
            }}
          >
            <Typography
              variant="caption"
              sx={{
                px: 2,
                py: 1,
                color: 'text.secondary',
                fontWeight: 800,
                display: 'block',
                letterSpacing: '0.08em',
                fontSize: '0.68rem',
              }}
            >
              {t('nav.switchRoleView').toUpperCase()}
            </Typography>
            {availableRoles.map((r) => (
              <MenuItem
                key={r}
                selected={r === activeRole}
                onClick={() => handleRoleChange(r as UserRole)}
                sx={{
                  borderRadius: 2,
                  py: 1,
                  px: 1.5,
                  mb: 0.35,
                  fontSize: '0.84rem',
                  fontWeight: r === activeRole ? 800 : 500,
                  transition: 'all 0.18s ease',
                  '&.Mui-selected': {
                    backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : 'rgba(79, 70, 229, 0.12)',
                    color: isDark ? '#A5B4FC' : '#4F46E5',
                  },
                  '&:hover': {
                    backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : 'rgba(79, 70, 229, 0.08)',
                    transform: 'translateX(3px)',
                  },
                }}
              >
                {r.replace(/_/g, ' ')}
              </MenuItem>
            ))}
          </Menu>

          {/* Luxury Theme Mode Switcher */}
          <Tooltip title={themeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
            <IconButton
              onClick={() => dispatch(toggleThemeMode())}
              size="small"
              sx={{
                border: '1px solid',
                borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)',
                borderRadius: 2.5,
                p: 0.9,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
                color: isDark ? '#F8FAFC' : '#0F172A',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                '&:hover': {
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.18)' : 'rgba(79, 70, 229, 0.1)',
                  borderColor: isDark ? '#818CF8' : '#4F46E5',
                  transform: 'rotate(20deg) scale(1.08)',
                  boxShadow: isDark ? '0 0 18px rgba(99, 102, 241, 0.35)' : 'none',
                },
              }}
            >
              {themeMode === 'dark' ? (
                <LightModeOutlinedIcon sx={{ fontSize: 20, color: '#FCD34D' }} />
              ) : (
                <DarkModeOutlinedIcon sx={{ fontSize: 20, color: '#4F46E5' }} />
              )}
            </IconButton>
          </Tooltip>

          {/* Multi-Language Selector */}
          <LanguageSelector variant="compact" size="small" />

          {/* Notifications Icon with Radar Beacon */}
          <IconButton
            size="small"
            sx={{
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'divider',
              borderRadius: 2.5,
              p: 0.9,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : '#F8FAFC',
                borderColor: isDark ? '#818CF8' : '#CBD5E1',
                transform: 'translateY(-2px)',
                boxShadow: isDark ? '0 0 16px rgba(99, 102, 241, 0.25)' : 'none',
              },
            }}
          >
            <Badge
              variant="dot"
              sx={{
                '& .MuiBadge-badge': {
                  backgroundColor: '#06B6D4',
                  boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
                  animation: 'radarPulse 2s infinite',
                },
              }}
            >
              <NotificationsOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
            </Badge>
          </IconButton>

          <Divider
            orientation="vertical"
            flexItem
            sx={{
              my: 1.5,
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'divider',
            }}
          />

          {/* User Avatar with Iris-Cyan Gradient Finish */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              cursor: 'pointer',
              p: 0.6,
              borderRadius: 3,
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              border: '1px solid transparent',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.08)' : 'rgba(79, 70, 229, 0.05)',
                borderColor: isDark ? 'rgba(99, 102, 241, 0.25)' : 'rgba(79, 70, 229, 0.2)',
                transform: 'translateY(-1px)',
              },
            }}
            onClick={handleProfileMenuOpen}
          >
            <Box sx={{ position: 'relative' }}>
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  background: 'linear-gradient(135deg, #6366F1 0%, #06B6D4 100%)',
                  fontSize: 14,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  boxShadow: isDark
                    ? '0 0 14px rgba(99, 102, 241, 0.4)'
                    : '0 2px 8px rgba(79, 70, 229, 0.25)',
                  border: '1.5px solid rgba(255, 255, 255, 0.3)',
                }}
              >
                {user ? `${user.firstName?.[0] || 'U'}${user.lastName?.[0] || ''}` : 'U'}
              </Avatar>
              <Box
                sx={{
                  position: 'absolute',
                  bottom: -1,
                  right: -1,
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: '#10B981',
                  border: `2px solid ${theme.palette.background.paper}`,
                  animation: 'radarPulse 2.5s infinite',
                }}
              />
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'block' }, textAlign: 'left' }}>
              <Typography variant="subtitle2" sx={{ lineHeight: 1.2, fontWeight: 800, color: 'text.primary', letterSpacing: '-0.01em' }}>
                {user ? `${user.firstName} ${user.lastName}` : 'Executive Partner'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.74rem' }}>
                {user?.email || 'partner@logistics.io'}
              </Typography>
            </Box>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleProfileMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              sx: {
                borderRadius: 3,
                mt: 1,
                minWidth: 200,
                p: 0.5,
              },
            }}
          >
            <MenuItem
              onClick={() => {
                handleProfileMenuClose();
                router.push('/dashboard');
              }}
              sx={{
                borderRadius: 2,
                py: 1,
                px: 1.5,
                transition: 'all 0.15s ease',
                '&:hover': {
                  backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : 'rgba(79, 70, 229, 0.08)',
                  transform: 'translateX(3px)',
                },
              }}
            >
              <ListItemIcon>
                <AccountCircleIcon fontSize="small" sx={{ color: isDark ? '#A5B4FC' : 'text.secondary' }} />
              </ListItemIcon>
              <Typography variant="body2" fontWeight={700}>
                {t('nav.myProfile')}
              </Typography>
            </MenuItem>
            <Divider sx={{ my: 0.5, borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'divider' }} />
            <MenuItem
              onClick={handleLogout}
              sx={{
                borderRadius: 2,
                py: 1,
                px: 1.5,
                color: '#F43F5E',
                transition: 'all 0.15s ease',
                '&:hover': {
                  backgroundColor: 'rgba(244, 63, 94, 0.12)',
                  transform: 'translateX(3px)',
                },
              }}
            >
              <ListItemIcon>
                <LogoutIcon fontSize="small" sx={{ color: '#F43F5E' }} />
              </ListItemIcon>
              <Typography variant="body2" fontWeight={700} color="error">
                {t('nav.signOut')}
              </Typography>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
