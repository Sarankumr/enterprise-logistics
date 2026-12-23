import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Typography,
  TableHead,
  Box,
  useTheme,
} from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

export interface ColumnDef<T> {
  id: string;
  label: string;
  minWidth?: number;
  align?: 'right' | 'left' | 'center';
  render?: (row: T) => React.ReactNode;
}

export interface CustomTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  emptyMessage?: string;
  emptySubtitle?: string;
}

export function CustomTable<T extends { id?: string | number }>({
  columns,
  data,
  emptyMessage = 'No records found',
  emptySubtitle = 'Try adjusting your search criteria or filters.',
}: CustomTableProps<T>) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E5E7EB',
        borderRadius: '28px', // Ultra-curved luxury design from reference screenshots
        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : '#FFFFFF',
        overflow: 'hidden',
        boxShadow: isDark
          ? '0 8px 30px rgba(0, 0, 0, 0.4)'
          : '0 4px 20px rgba(0, 0, 0, 0.03)',
      }}
    >
      <Table sx={{ minWidth: 650 }}>
        <TableHead>
          <TableRow
            sx={{
              backgroundColor: isDark ? 'rgba(30, 41, 59, 0.5)' : '#FFFFFF',
              borderBottom: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E5E7EB',
            }}
          >
            {columns.map((col) => (
              <TableCell
                key={col.id}
                align={col.align || 'left'}
                sx={{
                  minWidth: col.minWidth,
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: isDark ? 'rgba(226, 232, 240, 0.85)' : '#475569',
                  py: 2.25,
                  px: 3,
                  borderBottom: 'none',
                }}
              >
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} align="center" sx={{ py: 8, border: 0 }}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : '#EEF2FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'primary.main',
                    }}
                  >
                    <InboxOutlinedIcon sx={{ fontSize: 28 }} />
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 800, color: 'text.primary' }}>
                    {emptyMessage}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 380, fontSize: '0.825rem' }}>
                    {emptySubtitle}
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            data.map((row, index) => (
              <TableRow
                key={row.id || index}
                hover
                sx={{
                  transition: 'background-color 0.18s ease',
                  borderBottom: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F1F5F9',
                  '&:last-child': {
                    borderBottom: 'none',
                  },
                  '&:hover': {
                    backgroundColor: isDark
                      ? 'rgba(99, 102, 241, 0.08) !important'
                      : '#F8FAFC !important',
                  },
                  '& td': {
                    py: 2,
                    px: 3,
                    borderBottom: 'none',
                  },
                }}
              >
                {columns.map((col) => (
                  <TableCell key={col.id} align={col.align || 'left'}>
                    {col.render ? col.render(row) : (row as any)[col.id]}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
export default CustomTable;
