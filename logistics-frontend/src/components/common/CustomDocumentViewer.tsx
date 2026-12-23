import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DownloadIcon from '@mui/icons-material/Download';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

export interface CustomDocumentViewerProps {
  documentTitle: string;
  documentType: string;
  fileUrl: string;
  fileSize?: string | number;
}

export const CustomDocumentViewer: React.FC<CustomDocumentViewerProps> = ({
  documentTitle,
  documentType,
  fileUrl,
  fileSize,
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'background.paper',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <PictureAsPdfIcon sx={{ color: '#EF4444', fontSize: 28 }} />
        </Box>
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            {documentTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {documentType.replace(/_/g, ' ')} {fileSize ? `• ${fileSize}` : ''}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<OpenInNewIcon />}
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Preview
        </Button>
        <Button
          variant="contained"
          size="small"
          startIcon={<DownloadIcon />}
          href={fileUrl}
          download
        >
          Download
        </Button>
      </Box>
    </Paper>
  );
};

