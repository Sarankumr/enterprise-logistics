'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  useTheme,
} from '@mui/material';
import { AppLayout } from '../../../components/layout/AppLayout';
import { RoleGuard } from '../../../components/layout/RoleGuard';
import {
  CustomButton,
  CustomStatusChip,
  CustomFileUpload,
  CustomModal,
  CustomSelect,
  CustomInput,
  CustomBreadcrumbs,
  CustomLoader,
  CustomTable,
  ColumnDef,
} from '../../../components/common';
import {
  useGetDocumentsQuery,
  useUploadDocumentMutation,
  useReviewDocumentMutation,
} from '../../../services/api/documentsApi';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DownloadIcon from '@mui/icons-material/Download';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';

export default function DocumentsPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { data, isLoading, refetch } = useGetDocumentsQuery({});
  const [uploadMutation, { isLoading: isUploading }] = useUploadDocumentMutation();
  const [reviewMutation] = useReviewDocumentMutation();

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [docType, setDocType] = useState('COMMERCIAL_INVOICE');
  const [docTitle, setDocTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const documents = data?.data || [];

  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('title', docTitle || selectedFile.name);
    formData.append('documentType', docType);

    try {
      await uploadMutation(formData).unwrap();
      setUploadModalOpen(false);
      setSelectedFile(null);
      setDocTitle('');
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await reviewMutation({ id, status }).unwrap();
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  const columns: ColumnDef<any>[] = [
    {
      id: 'title',
      label: 'DOCUMENT TITLE',
      minWidth: 220,
      render: (d) => (
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', color: 'text.primary' }}>
            {d.title}
          </Typography>
          <Typography sx={{ fontSize: '0.74rem', color: 'text.secondary', fontFamily: 'monospace' }}>
            Doc Ref: {d.documentNumber}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'type',
      label: 'TYPE',
      minWidth: 180,
      render: (d) => (
        <Typography sx={{ fontWeight: 700, fontSize: '0.84rem', color: 'text.primary' }}>
          {d.documentType?.replace(/_/g, ' ')}
        </Typography>
      ),
    },
    {
      id: 'fileName',
      label: 'FILE NAME',
      minWidth: 180,
      render: (d) => (
        <Typography sx={{ color: 'text.secondary', fontSize: '0.825rem', fontFamily: 'monospace' }}>
          {d.fileName}
        </Typography>
      ),
    },
    {
      id: 'status',
      label: 'STATUS',
      minWidth: 140,
      render: (d) => <CustomStatusChip status={d.documentStatus} />,
    },
    {
      id: 'actions',
      label: 'ACTIONS',
      align: 'right',
      minWidth: 220,
      render: (d) => (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          {d.documentStatus === 'UNDER_REVIEW' && (
            <>
              <Button
                size="small"
                startIcon={<CheckCircleOutlineIcon sx={{ fontSize: 16 }} />}
                onClick={() => handleReview(d.id, 'APPROVED')}
                sx={{
                  borderRadius: '20px',
                  px: 1.75,
                  py: 0.5,
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  backgroundColor: isDark ? 'rgba(34, 197, 94, 0.2)' : '#DCFCE7',
                  color: isDark ? '#86EFAC' : '#15803D',
                  border: isDark ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid #BBF7D0',
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: isDark ? 'rgba(34, 197, 94, 0.3)' : '#BBF7D0',
                  },
                }}
              >
                Approve
              </Button>
              <Button
                size="small"
                startIcon={<CancelOutlinedIcon sx={{ fontSize: 16 }} />}
                onClick={() => handleReview(d.id, 'REJECTED')}
                sx={{
                  borderRadius: '20px',
                  px: 1.75,
                  py: 0.5,
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  backgroundColor: isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2',
                  color: isDark ? '#FCA5A5' : '#B91C1C',
                  border: isDark ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid #FECACA',
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: isDark ? 'rgba(239, 68, 68, 0.3)' : '#FECACA',
                  },
                }}
              >
                Reject
              </Button>
            </>
          )}
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
            href={d.fileUrl}
            download
            sx={{
              borderRadius: '20px',
              px: 2,
              py: 0.5,
              fontSize: '0.76rem',
              fontWeight: 700,
              textTransform: 'none',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : '#E2E8F0',
              backgroundColor: isDark ? 'transparent' : '#FFFFFF',
              color: isDark ? '#F8FAFC' : '#0F172A',
              '&:hover': {
                borderColor: isDark ? '#818CF8' : '#CBD5E1',
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.12)' : '#F8FAFC',
              },
            }}
          >
            Download
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <AppLayout>
      <RoleGuard>
        <CustomBreadcrumbs
          items={[
            { label: 'Compliance', href: '/dashboard' },
            { label: 'Document Management System' },
          ]}
        />

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3.5 }}>
          <Box>
            <Typography variant="h4" fontWeight={800} color="text.primary" letterSpacing="-0.02em">
              Document Management Center
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Centralized repository for Bills of Lading, AWBs, Customs Declarations, and POs
            </Typography>
          </Box>

          <CustomButton
            variant="contained"
            color="primary"
            startIcon={<CloudUploadIcon />}
            onClick={() => setUploadModalOpen(true)}
            sx={{
              borderRadius: '24px',
              px: 3,
              py: 1.1,
              backgroundColor: isDark ? '#6366F1' : '#0F172A',
              '&:hover': {
                backgroundColor: isDark ? '#4F46E5' : '#1E293B',
              },
            }}
          >
            Upload Document
          </CustomButton>
        </Box>

        {isLoading ? (
          <CustomLoader message="Loading document repository..." />
        ) : (
          <CustomTable<any>
            columns={columns}
            data={documents}
            emptyMessage="No documents found"
            emptySubtitle="Upload shipping manifests, commercial invoices, or bills of lading to start verification."
          />
        )}

        {/* Upload Modal */}
        <CustomModal
          open={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
          title="Upload Consignment Document"
          actions={
            <>
              <Button onClick={() => setUploadModalOpen(false)} sx={{ borderRadius: '20px', textTransform: 'none' }}>
                Cancel
              </Button>
              <CustomButton
                variant="contained"
                loading={isUploading}
                disabled={!selectedFile}
                onClick={handleUpload}
                sx={{ borderRadius: '24px', px: 3, backgroundColor: isDark ? '#6366F1' : '#0F172A' }}
              >
                Upload File
              </CustomButton>
            </>
          }
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <CustomSelect
              label="Document Classification"
              value={docType}
              onChange={(e) => setDocType(e.target.value as string)}
              options={[
                { label: 'Commercial Invoice', value: 'COMMERCIAL_INVOICE' },
                { label: 'Packing List', value: 'PACKING_LIST' },
                { label: 'Ocean Bill of Lading', value: 'BILL_OF_LADING' },
                { label: 'Air Waybill (AWB)', value: 'AIR_WAYBILL' },
                { label: 'Certificate of Origin', value: 'CERTIFICATE_OF_ORIGIN' },
                { label: 'Customs Declaration', value: 'CUSTOMS_DECLARATION' },
                { label: 'Import / Export Permit', value: 'IMPORT_PERMIT' },
                { label: 'Proof of Delivery (POD)', value: 'PROOF_OF_DELIVERY' },
              ]}
            />

            <CustomInput
              label="Document Title"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g. Commercial Invoice #481920"
            />

            <CustomFileUpload onFileSelect={(file) => setSelectedFile(file)} />
          </Box>
        </CustomModal>
      </RoleGuard>
    </AppLayout>
  );
}
