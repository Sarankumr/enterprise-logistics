'use client';

import React, { useState } from 'react';
import {
  Box,
  Button,
  Menu,
  MenuItem,
  Typography,
  ListItemIcon,
  ListItemText,
  Tooltip,
  useTheme,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation, Language, LanguageOption } from '../../i18n';

interface LanguageSelectorProps {
  variant?: 'compact' | 'outlined' | 'text' | 'pill';
  size?: 'small' | 'medium';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'compact',
  size = 'small',
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { language, setLanguage, languages, currentOption, t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (lang: Language) => {
    setLanguage(lang);
    handleClose();
  };

  return (
    <Box>
      <Tooltip title={t('common.selectLanguage')}>
        <Button
          onClick={handleClick}
          size={size}
          variant="outlined"
          endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 16, color: 'text.secondary' }} />}
          startIcon={
            <Box component="span" sx={{ fontSize: 16, lineHeight: 1 }}>
              {currentOption.flag}
            </Box>
          }
          sx={{
            textTransform: 'none',
            color: 'text.primary',
            borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
            backdropFilter: 'blur(8px)',
            borderRadius: 2.5,
            px: 1.5,
            py: 0.6,
            minWidth: 0,
            fontWeight: 700,
            fontSize: '0.82rem',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            '&:hover': {
              borderColor: isDark ? '#818CF8' : '#4F46E5',
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : 'rgba(79, 70, 229, 0.08)',
              transform: 'translateY(-1px)',
              boxShadow: isDark ? '0 0 12px rgba(99, 102, 241, 0.25)' : '0 2px 6px rgba(0, 0, 0, 0.06)',
            },
          }}
        >
          {variant === 'compact' ? currentOption.code.toUpperCase() : currentOption.nativeName}
        </Button>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 200,
            borderRadius: 3,
            p: 0.5,
          },
        }}
      >
        <Typography
          variant="caption"
          sx={{
            px: 2,
            py: 1,
            color: 'text.secondary',
            fontWeight: 700,
            display: 'block',
            letterSpacing: '0.06em',
            fontSize: '0.7rem',
          }}
        >
          {t('common.selectLanguage').toUpperCase()}
        </Typography>

        {languages.map((lang: LanguageOption) => {
          const isSelected = lang.code === language;
          return (
            <MenuItem
              key={lang.code}
              selected={isSelected}
              onClick={() => handleSelect(lang.code)}
              sx={{
                py: 1,
                px: 1.5,
                borderRadius: 2,
                mb: 0.25,
                transition: 'all 0.12s ease',
                '&.Mui-selected': {
                  backgroundColor: isDark
                    ? 'rgba(99, 102, 241, 0.2)'
                    : 'rgba(79, 70, 229, 0.1)',
                  fontWeight: 700,
                  '&:hover': {
                    backgroundColor: isDark
                      ? 'rgba(99, 102, 241, 0.28)'
                      : 'rgba(79, 70, 229, 0.16)',
                  },
                },
                '&:hover': {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'rgba(79, 70, 229, 0.04)',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 28, fontSize: 18 }}>
                {lang.flag}
              </ListItemIcon>
              <ListItemText
                primary={lang.nativeName}
                secondary={lang.name !== lang.nativeName ? lang.name : undefined}
                primaryTypographyProps={{
                  fontSize: '0.85rem',
                  fontWeight: isSelected ? 700 : 500,
                  color: isSelected ? 'primary.main' : 'text.primary',
                }}
                secondaryTypographyProps={{
                  fontSize: '0.72rem',
                  color: 'text.secondary',
                }}
              />
              {isSelected && (
                <CheckIcon sx={{ fontSize: 16, color: 'primary.main', ml: 1 }} />
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  );
};

export default LanguageSelector;
