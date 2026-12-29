'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  MenuItem,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
  FormControlLabel,
  CircularProgress,
} from '@mui/material';
import axios from 'axios';
import { AppLayout } from '../../../../components/layout/AppLayout';
import { RoleGuard } from '../../../../components/layout/RoleGuard';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1';

export default function AdminMobileConfigPage() {
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const [policies, setPolicies] = useState<any[]>([]);
  const [versions, setVersions] = useState<any[]>([]);
  const [kycList, setKycList] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [broadcast, setBroadcast] = useState({ app: 'all', title: '', body: '', category: 'SYSTEM' });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [p, v, k, a] = await Promise.all([
        axios.get(`${API_BASE}/mobile/regional-policies`),
        axios.get(`${API_BASE}/mobile/admin/app-config`),
        axios.get(`${API_BASE}/mobile/kyc`),
        axios.get(`${API_BASE}/mobile/analytics/summary`),
      ]);
      setPolicies(p.data.data || []);
      setVersions(v.data.data || []);
      setKycList(k.data.data || []);
      setAnalytics(a.data.data || null);
    } catch (err: any) {
      setToast({ type: 'error', msg: err?.message || 'Failed to load mobile config' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const savePolicy = async (policy: any) => {
    try {
      await axios.put(`${API_BASE}/mobile/admin/regional-policies`, policy);
      setToast({ type: 'success', msg: `Saved policy & ${policy.taxRegime} for ${policy.stateName}, ${policy.countryCode}` });
      loadAll();
    } catch (err: any) {
      setToast({ type: 'error', msg: err?.message || 'Save failed' });
    }
  };

  const saveVersion = async (cfg: any) => {
    try {
      await axios.put(`${API_BASE}/mobile/admin/app-config`, cfg);
      setToast({ type: 'success', msg: `Updated ${cfg.app} (${cfg.platform}) version config` });
      loadAll();
    } catch (err: any) {
      setToast({ type: 'error', msg: err?.message || 'Save failed' });
    }
  };

  const reviewKyc = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await axios.patch(`${API_BASE}/mobile/admin/kyc/${id}/review`, {
        status,
        reviewNotes: `${status} via Web Admin Portal`,
      });
      setToast({ type: 'success', msg: `KYC record ${status.toLowerCase()}` });
      loadAll();
    } catch (err: any) {
      setToast({ type: 'error', msg: err?.message || 'Review failed' });
    }
  };

  const sendBroadcast = async () => {
    if (!broadcast.title.trim()) return;
    try {
      await axios.post(`${API_BASE}/mobile/admin/notifications/broadcast`, broadcast);
      setToast({ type: 'success', msg: 'Push broadcast dispatched to mobile apps' });
      setBroadcast({ app: 'all', title: '', body: '', category: 'SYSTEM' });
    } catch (err: any) {
      setToast({ type: 'error', msg: err?.message || 'Broadcast failed' });
    }
  };

  return (
    <RoleGuard allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
      <AppLayout>
        <Box sx={{ p: 3 }}>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Mobile Apps Control Plane
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Manage country/state pricing, GST/VAT/Sales Tax, force-update versions, KYC verification, push broadcasts, and analytics for both Customer & Vendor apps.
          </Typography>

          {toast ? (
            <Alert severity={toast.type} onClose={() => setToast(null)} sx={{ mb: 2 }}>
              {toast.msg}
            </Alert>
          ) : null}

          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
            <Tab label="Regional Policies & GST" />
            <Tab label="App Versions & Force Update" />
            <Tab label="KYC Verification Queue" />
            <Tab label="Push Broadcast" />
            <Tab label="Mobile Analytics" />
          </Tabs>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : null}

          {!loading && tab === 0 ? (
            <Grid container spacing={2}>
              {policies.map((pol, idx) => (
                <Grid item xs={12} md={6} key={pol.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Typography variant="h6" fontWeight={700}>
                          {pol.stateName}, {pol.countryName}
                        </Typography>
                        <Chip label={`${pol.taxRegime} ${pol.taxRatePct}%`} color="primary" size="small" />
                      </Box>
                      <Grid container spacing={1.5}>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label={`Base Rate/kg (${pol.currency})`}
                            type="number"
                            value={pol.baseRatePerKg}
                            onChange={(e) => {
                              const next = [...policies];
                              next[idx] = { ...pol, baseRatePerKg: Number(e.target.value) };
                              setPolicies(next);
                            }}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Handling Fee"
                            type="number"
                            value={pol.handlingFee}
                            onChange={(e) => {
                              const next = [...policies];
                              next[idx] = { ...pol, handlingFee: Number(e.target.value) };
                              setPolicies(next);
                            }}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Tax %"
                            type="number"
                            value={pol.taxRatePct}
                            onChange={(e) => {
                              const next = [...policies];
                              const rate = Number(e.target.value);
                              next[idx] = {
                                ...pol,
                                taxRatePct: rate,
                                ...(pol.taxRegime === 'GST' ? { cgstPct: rate / 2, sgstPct: rate / 2, igstPct: rate } : {}),
                              };
                              setPolicies(next);
                            }}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Fuel %"
                            type="number"
                            value={pol.fuelSurchargePct}
                            onChange={(e) => {
                              const next = [...policies];
                              next[idx] = { ...pol, fuelSurchargePct: Number(e.target.value) };
                              setPolicies(next);
                            }}
                          />
                        </Grid>
                        <Grid item xs={4}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Refund Days"
                            type="number"
                            value={pol.refundWindowDays}
                            onChange={(e) => {
                              const next = [...policies];
                              next[idx] = { ...pol, refundWindowDays: Number(e.target.value) };
                              setPolicies(next);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Policy Summary"
                            value={pol.policySummary}
                            onChange={(e) => {
                              const next = [...policies];
                              next[idx] = { ...pol, policySummary: e.target.value };
                              setPolicies(next);
                            }}
                          />
                        </Grid>
                      </Grid>
                      <Button variant="contained" sx={{ mt: 2 }} onClick={() => savePolicy(pol)}>
                        Save {pol.stateCode} Policy & Tax
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : null}

          {!loading && tab === 1 ? (
            <Grid container spacing={2}>
              {versions.map((cfg, idx) => (
                <Grid item xs={12} md={6} key={`${cfg.app}-${cfg.platform}`}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" fontWeight={700} gutterBottom>
                        {cfg.app.toUpperCase()} APP — {cfg.platform.toUpperCase()}
                      </Typography>
                      <Grid container spacing={1.5}>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Min Supported Version"
                            value={cfg.minSupportedVersion}
                            onChange={(e) => {
                              const next = [...versions];
                              next[idx] = { ...cfg, minSupportedVersion: e.target.value };
                              setVersions(next);
                            }}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Latest Version"
                            value={cfg.latestVersion}
                            onChange={(e) => {
                              const next = [...versions];
                              next[idx] = { ...cfg, latestVersion: e.target.value };
                              setVersions(next);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={Boolean(cfg.forceUpdate)}
                                onChange={(e) => {
                                  const next = [...versions];
                                  next[idx] = { ...cfg, forceUpdate: e.target.checked };
                                  setVersions(next);
                                }}
                              />
                            }
                            label="Force Update Enabled"
                          />
                          <FormControlLabel
                            control={
                              <Switch
                                checked={Boolean(cfg.maintenanceMode)}
                                onChange={(e) => {
                                  const next = [...versions];
                                  next[idx] = { ...cfg, maintenanceMode: e.target.checked };
                                  setVersions(next);
                                }}
                              />
                            }
                            label="Maintenance Mode"
                          />
                        </Grid>
                      </Grid>
                      <Button variant="contained" sx={{ mt: 2 }} onClick={() => saveVersion(cfg)}>
                        Update Version Gate
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : null}

          {!loading && tab === 2 ? (
            <Grid container spacing={2}>
              {kycList.map((k) => (
                <Grid item xs={12} md={6} key={k.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography fontWeight={700}>{k.userName} ({k.app.toUpperCase()})</Typography>
                        <Chip
                          label={k.status}
                          color={k.status === 'APPROVED' ? 'success' : k.status === 'REJECTED' ? 'error' : 'warning'}
                          size="small"
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {k.documentType} · {k.documentNumber} · {k.stateCode}, {k.countryCode}
                      </Typography>
                      <Typography variant="caption" display="block" sx={{ mb: 1.5 }}>
                        File: {k.fileName}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button variant="contained" color="success" size="small" onClick={() => reviewKyc(k.id, 'APPROVED')}>
                          Approve
                        </Button>
                        <Button variant="outlined" color="error" size="small" onClick={() => reviewKyc(k.id, 'REJECTED')}>
                          Reject
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : null}

          {!loading && tab === 3 ? (
            <Card sx={{ maxWidth: 620 }}>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Broadcast Firebase / Push Notification
                </Typography>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Target App"
                  value={broadcast.app}
                  onChange={(e) => setBroadcast({ ...broadcast, app: e.target.value })}
                  sx={{ mb: 2 }}
                >
                  <MenuItem value="all">Both Customer & Vendor Apps</MenuItem>
                  <MenuItem value="customer">Customer App Only</MenuItem>
                  <MenuItem value="vendor">Vendor App Only</MenuItem>
                </TextField>
                <TextField
                  fullWidth
                  size="small"
                  label="Title"
                  value={broadcast.title}
                  onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  size="small"
                  label="Message"
                  value={broadcast.body}
                  onChange={(e) => setBroadcast({ ...broadcast, body: e.target.value })}
                  sx={{ mb: 2 }}
                />
                <Button variant="contained" onClick={sendBroadcast}>
                  Send Push Broadcast
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {!loading && tab === 4 && analytics ? (
            <Grid container spacing={2}>
              {[
                ['Total Orders', analytics.totalOrders],
                ['Delivered', analytics.deliveredOrders],
                ['Completed Payments', analytics.completedPayments],
                ['KYC Pending', analytics.totalKycPending],
                ['Open Support Tickets', analytics.totalTicketsOpen],
                ['Avg App Rating', `${analytics.avgRating} ★ (${analytics.ratingsCount})`],
                ['Tracked Events', analytics.totalEvents],
                ['FCM Tokens', analytics.deviceTokensRegistered],
              ].map(([label, val]) => (
                <Grid item xs={6} md={3} key={String(label)}>
                  <Card>
                    <CardContent>
                      <Typography variant="body2" color="text.secondary">{label}</Typography>
                      <Typography variant="h4" fontWeight={800}>{val}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : null}
        </Box>
      </AppLayout>
    </RoleGuard>
  );
}
