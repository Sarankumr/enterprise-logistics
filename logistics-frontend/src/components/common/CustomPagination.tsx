import React from 'react';
import { Box, Pagination, Typography, Select, MenuItem, FormControl } from '@mui/material';

export interface CustomPaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (newPage: number) => void;
  onLimitChange?: (newLimit: number) => void;
}

export const CustomPagination: React.FC<CustomPaginationProps> = ({
  page,
  total,
  limit,
  onPageChange,
  onLimitChange,
}) => {
  const totalPages = Math.ceil(total / limit) || 1;
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <Box
      sx={{
        py: 2,
        px: 1,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of <strong>{total}</strong> entries
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {onLimitChange && (
          <FormControl size="small" sx={{ minWidth: 80 }}>
            <Select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              sx={{ borderRadius: 1.5, height: 32, fontSize: '0.8125rem' }}
            >
              <MenuItem value={10}>10 / page</MenuItem>
              <MenuItem value={25}>25 / page</MenuItem>
              <MenuItem value={50}>50 / page</MenuItem>
            </Select>
          </FormControl>
        )}

        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, val) => onPageChange(val)}
          color="primary"
          shape="rounded"
          size="medium"
        />
      </Box>
    </Box>
  );
};

