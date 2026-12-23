import React from 'react';
import { Breadcrumbs, Link as MuiLink, Typography, Box } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface CustomBreadcrumbsProps {
  items: BreadcrumbItem[];
}

export const CustomBreadcrumbs: React.FC<CustomBreadcrumbsProps> = ({ items }) => {
  return (
    <Box sx={{ mb: 2.5 }}>
      <Breadcrumbs
        separator={<NavigateNextIcon sx={{ color: 'text.secondary', fontSize: 16 }} />}
        aria-label="breadcrumb"
      >
        <MuiLink
          underline="hover"
          color="inherit"
          href="/dashboard"
          sx={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '0.825rem',
            color: 'text.secondary',
            fontWeight: 500,
            transition: 'color 0.15s ease',
            '&:hover': { color: 'primary.main' },
          }}
        >
          <HomeOutlinedIcon sx={{ mr: 0.5, fontSize: 16, color: 'text.secondary' }} />
          Home
        </MuiLink>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return isLast ? (
            <Typography
              key={item.label}
              sx={{
                fontSize: '0.825rem',
                fontWeight: 600,
                color: 'text.primary',
              }}
            >
              {item.label}
            </Typography>
          ) : (
            <MuiLink
              key={item.label}
              underline="hover"
              color="inherit"
              href={item.href || '#'}
              sx={{
                fontSize: '0.825rem',
                color: 'text.secondary',
                fontWeight: 500,
                transition: 'color 0.15s ease',
                '&:hover': { color: 'primary.main' },
              }}
            >
              {item.label}
            </MuiLink>
          );
        })}
      </Breadcrumbs>
    </Box>
  );
};

export default CustomBreadcrumbs;
