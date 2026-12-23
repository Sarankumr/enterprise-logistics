import React from 'react';
import { Tabs, Tab, Box, TabsProps } from '@mui/material';

export interface TabItem {
  label: string;
  value: string | number;
  icon?: React.ReactElement;
  badgeCount?: number;
}

export interface CustomTabsProps extends Omit<TabsProps, 'onChange'> {
  tabs: TabItem[];
  value: string | number;
  onChange: (newValue: any) => void;
}

export const CustomTabs: React.FC<CustomTabsProps> = ({
  tabs,
  value,
  onChange,
  ...props
}) => {
  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
      <Tabs
        value={value}
        onChange={(_, val) => onChange(val)}
        textColor="primary"
        indicatorColor="primary"
        sx={{
          '& .MuiTab-root': {
            textTransform: 'none',
            fontWeight: 600,
            fontSize: '0.9375rem',
            minHeight: 48,
          },
        }}
        {...props}
      >
        {tabs.map((t) => (
          <Tab
            key={t.value}
            value={t.value}
            label={t.badgeCount !== undefined ? `${t.label} (${t.badgeCount})` : t.label}
            icon={t.icon}
            iconPosition="start"
          />
        ))}
      </Tabs>
    </Box>
  );
};

