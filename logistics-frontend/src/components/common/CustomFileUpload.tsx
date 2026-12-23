import React, { useRef, useState } from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AttachFileIcon from '@mui/icons-material/AttachFile';

export interface CustomFileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSizeMb?: number;
  label?: string;
}

export const CustomFileUpload: React.FC<CustomFileUploadProps> = ({
  onFileSelect,
  accept = '.pdf,.doc,.docx,.png,.jpg,.jpeg',
  maxSizeMb = 25,
  label = 'Drag and drop files here, or browse',
}) => {
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > maxSizeMb * 1024 * 1024) {
        setError(`File size exceeds maximum allowed size of ${maxSizeMb} MB`);
        return;
      }
      setError(null);
      setSelectedFileName(file.name);
      onFileSelect(file);
    }
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        border: '2px dashed',
        borderColor: 'divider',
        borderRadius: 3,
        textAlign: 'center',
        backgroundColor: (theme) =>
          theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        '&:hover': {
          borderColor: 'primary.main',
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark'
              ? 'rgba(99, 102, 241, 0.08)'
              : 'rgba(79, 70, 229, 0.04)',
        },
      }}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        hidden
        accept={accept}
        onChange={handleFileChange}
      />
      <CloudUploadIcon sx={{ fontSize: 44, color: 'primary.main', mb: 1 }} />
      <Typography variant="subtitle1" fontWeight={600} color="text.primary">
        {selectedFileName ? selectedFileName : label}
      </Typography>
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
        Supports PDF, Word, PNG, JPG (Max {maxSizeMb} MB)
      </Typography>
      {error && (
        <Typography variant="caption" color="error.main" sx={{ mt: 1, display: 'block', fontWeight: 600 }}>
          {error}
        </Typography>
      )}
    </Paper>
  );
};

