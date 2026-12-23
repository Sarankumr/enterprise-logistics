import React from 'react';
import { Box } from '@mui/material';
import { DataGrid, DataGridProps } from '@mui/x-data-grid';

export interface CustomDataGridProps extends DataGridProps {
  height?: number | string;
}

export const CustomDataGrid: React.FC<CustomDataGridProps> = ({
  height = 550,
  rows,
  columns,
  loading = false,
  pageSizeOptions = [10, 25, 50, 100],
  sx,
  ...props
}) => {
  return (
    <Box sx={{ height, width: '100%' }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        pageSizeOptions={pageSizeOptions}
        disableRowSelectionOnClick
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
          backgroundColor: 'background.paper',
          ...sx,
        }}
        {...props}
      />
    </Box>
  );
};

export default CustomDataGrid;
