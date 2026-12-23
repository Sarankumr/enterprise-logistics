import React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  DrawerProps,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

export interface CustomDrawerProps extends DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  width?: number | string;
}

export const CustomDrawer: React.FC<CustomDrawerProps> = ({
  open,
  onClose,
  title,
  children,
  width = 420,
  anchor = 'right',
  ...props
}) => {
  return (
    <Drawer
      anchor={anchor}
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { width: { xs: '100%', sm: width }, p: 0 },
      }}
      {...props}
    >
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <Divider />
      <Box sx={{ p: 2.5, overflowY: 'auto', flex: 1 }}>{children}</Box>
    </Drawer>
  );
};

