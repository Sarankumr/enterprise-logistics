'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Chip,
  Button,
  Avatar,
  Rating,
  Select,
  MenuItem,
  FormControl,
  IconButton,
  Tooltip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  useTheme,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';

export const StatisticsChartsSection: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [dateRange, setDateRange] = useState('MAR');
  const [activeTimeframe, setActiveTimeframe] = useState<'7D' | '30D' | '90D' | '1Y'>('30D');
  const [hoveredSplinePoint, setHoveredSplinePoint] = useState<{ x: number; y: number; val1: number; val2: number; label: string } | null>(null);

  // Spline Data Points for 30D
  const splineData = [
    { label: '20 May', val1: 42, val2: 28 },
    { label: '05 Jun', val1: 58, val2: 35 },
    { label: '22 Jun', val1: 49, val2: 44 },
    { label: '10 Jul', val1: 78, val2: 52 },
    { label: '28 Jul', val1: 65, val2: 60 },
    { label: '15 Aug', val1: 95, val2: 74 },
    { label: '02 Sep', val1: 82, val2: 68 },
    { label: '20 Sep', val1: 118, val2: 85 },
    { label: '10 Oct', val1: 104, val2: 92 },
    { label: '30 Nov', val1: 138, val2: 110 },
  ];

  // SVG dimensions for main spline chart
  const svgWidth = 600;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 30;

  // Convert points to SVG coordinates
  const getCoordinates = (index: number, val: number) => {
    const x = paddingX + (index / (splineData.length - 1)) * (svgWidth - 2 * paddingX);
    const y = svgHeight - paddingY - (val / 150) * (svgHeight - 2 * paddingY);
    return { x, y };
  };

  // Generate Smooth Bezier Path
  const generateSmoothPath = (values: number[]) => {
    const points = values.map((v, i) => getCoordinates(i, v));
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      path += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return path;
  };

  const line1Path = generateSmoothPath(splineData.map((d) => d.val1));
  const line2Path = generateSmoothPath(splineData.map((d) => d.val2));

  // Area path for line 1
  const firstPt = getCoordinates(0, splineData[0].val1);
  const lastPt = getCoordinates(splineData.length - 1, splineData[splineData.length - 1].val1);
  const area1Path = `${line1Path} L ${lastPt.x} ${svgHeight - paddingY} L ${firstPt.x} ${svgHeight - paddingY} Z`;

  // 7-day mini bar chart data
  const miniBarData = [45, 62, 58, 85, 72, 98, 92];

  // Donut Gauge Constants (72% from Image 2)
  const donutRadius = 38;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutOffset = donutCircumference * (1 - 0.72);

  // Speedometer Arc Constants (84% from Image 2)
  const arcRadius = 45;
  const arcCircumference = Math.PI * arcRadius;
  const arcOffset = arcCircumference * (1 - 0.84);

  // Latest Reviews / Manifest records from Image 2
  const reviewsData = [
    {
      id: 'rev-1',
      productName: 'Apple iPhone 15 Pro Max (500 Units)',
      trackingCode: 'CN-89420-US',
      customerName: 'Marcus Sterling',
      customerAvatar: 'M',
      rating: 5,
      reviewText: 'Consignment cleared Long Beach customs ahead of ETA with zero discrepancy.',
      status: 'Approved',
      time: 'Just now',
    },
    {
      id: 'rev-2',
      productName: 'Sony Alpha 7R V Camera Bodies',
      trackingCode: 'JP-23910-EU',
      customerName: 'Elena Rostova',
      customerAvatar: 'E',
      rating: 5,
      reviewText: 'Palletized cold-seal packing verified. Temperature logs stable throughout transit.',
      status: 'Approved',
      time: '14 min ago',
    },
    {
      id: 'rev-3',
      productName: 'Industrial Siemens PLC Modules',
      trackingCode: 'DE-49210-AS',
      customerName: 'Klaus Weber',
      customerAvatar: 'K',
      rating: 4,
      reviewText: 'Customs cleared Rotterdam port terminal J. In-transit via express freight.',
      status: 'In-transit',
      time: '1 hour ago',
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      {/* 1. TOP METRIC HEADER ROW (Matching Image 2 top bar) */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {/* Metric Pill 1: New Orders */}
        <Grid item xs={12} sm={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: '20px',
              backgroundColor: isDark ? '#16192E' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              boxShadow: isDark ? '0 6px 20px rgba(0,0,0,0.3)' : '0 4px 16px rgba(0,0,0,0.03)',
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '14px',
                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                color: '#22C55E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircleOutlineIcon sx={{ fontSize: 24 }} />
            </Box>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1 }}>
                  57
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  new orders
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.74rem' }}>
                Bookings awaiting automated dispatch
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Metric Pill 2: Orders On Hold */}
        <Grid item xs={12} sm={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: '20px',
              backgroundColor: isDark ? '#16192E' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              boxShadow: isDark ? '0 6px 20px rgba(0,0,0,0.3)' : '0 4px 16px rgba(0,0,0,0.03)',
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '14px',
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                color: '#F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PauseCircleOutlineIcon sx={{ fontSize: 24 }} />
            </Box>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1 }}>
                  5
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  orders on hold
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.74rem' }}>
                Pending customs documentation check
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Metric Pill 3: Critical stock / exceptions */}
        <Grid item xs={12} sm={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: '20px',
              backgroundColor: isDark ? '#16192E' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              boxShadow: isDark ? '0 6px 20px rgba(0,0,0,0.3)' : '0 4px 16px rgba(0,0,0,0.03)',
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '14px',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                color: '#EF4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <WarningAmberIcon sx={{ fontSize: 24 }} />
            </Box>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1 }}>
                  15
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  reorder alerts
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.74rem' }}>
                Inventory below minimum safe threshold
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* 2. MIDDLE SECTION: Total Sells Area Spline + Dual Metric Cards & Gauges */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {/* Left: Total Sells Main Spline Area Chart (Matching Image 2) */}
        <Grid item xs={12} lg={8}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: '24px',
              backgroundColor: isDark ? '#16192E' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: isDark ? '0 8px 30px rgba(0,0,0,0.4)' : '0 6px 24px rgba(0,0,0,0.03)',
            }}
          >
            {/* Header: Title + Subtitle + Date Selector Dropdown */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1.5 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', fontSize: '1.2rem', letterSpacing: '-0.02em' }}>
                  Total sells
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
                  Payment received across all global freight channels
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {/* Timeframe Chips */}
                {(['7D', '30D', '90D', '1Y'] as const).map((tf) => (
                  <Chip
                    key={tf}
                    label={tf}
                    size="small"
                    onClick={() => setActiveTimeframe(tf)}
                    sx={{
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.74rem',
                      borderRadius: '12px',
                      backgroundColor: activeTimeframe === tf
                        ? isDark
                          ? '#6366F1'
                          : '#1E2238'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.06)'
                        : '#F1F5F9',
                      color: activeTimeframe === tf ? '#FFFFFF' : 'text.secondary',
                    }}
                  />
                ))}

                {/* Date Dropdown */}
                <FormControl size="small" sx={{ minWidth: 140 }}>
                  <Select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    sx={{
                      borderRadius: '16px',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F8FAFC',
                    }}
                  >
                    <MenuItem value="MAR">Mar 1 - 31, 2026</MenuItem>
                    <MenuItem value="FEB">Feb 1 - 28, 2026</MenuItem>
                    <MenuItem value="JAN">Jan 1 - 31, 2026</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>

            {/* Smooth Spline Vector Canvas */}
            <Box sx={{ width: '100%', position: 'relative', pt: 1, pb: 0 }}>
              <svg width="100%" height="220" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
                <defs>
                  {/* Primary Line Gradient Fill */}
                  <linearGradient id="areaGradientPrimary" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={isDark ? "0.45" : "0.25"} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                  </linearGradient>
                  {/* Secondary Line Glow */}
                  <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#6366F1" />
                  </linearGradient>
                </defs>

                {/* Horizontal Chart Grid Lines */}
                <line x1={paddingX} y1={paddingY} x2={svgWidth - paddingX} y2={paddingY} stroke={isDark ? "rgba(255,255,255,0.06)" : "#F1F5F9"} strokeDasharray="4 4" />
                <line x1={paddingX} y1={svgHeight / 2} x2={svgWidth - paddingX} y2={svgHeight / 2} stroke={isDark ? "rgba(255,255,255,0.06)" : "#F1F5F9"} strokeDasharray="4 4" />
                <line x1={paddingX} y1={svgHeight - paddingY} x2={svgWidth - paddingX} y2={svgHeight - paddingY} stroke={isDark ? "rgba(255,255,255,0.1)" : "#E2E8F0"} />

                {/* Primary Filled Area */}
                <path d={area1Path} fill="url(#areaGradientPrimary)" />

                {/* Secondary Comparison Line */}
                <path d={line2Path} fill="none" stroke={isDark ? "#06B6D4" : "#0284C7"} strokeWidth="2.5" strokeDasharray="5 4" opacity="0.75" />

                {/* Primary Spline Line */}
                <path d={line1Path} fill="none" stroke="url(#strokeGradient)" strokeWidth="3" strokeLinecap="round" />

                {/* Interactive Data Nodes */}
                {splineData.map((d, i) => {
                  const pt = getCoordinates(i, d.val1);
                  return (
                    <g key={i}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="5"
                        fill="#FFFFFF"
                        stroke="#3B82F6"
                        strokeWidth="2.5"
                        style={{ cursor: 'pointer', transition: 'transform 0.15s ease' }}
                        onMouseEnter={() => setHoveredSplinePoint({ x: pt.x, y: pt.y, val1: d.val1, val2: d.val2, label: d.label })}
                        onMouseLeave={() => setHoveredSplinePoint(null)}
                      />
                    </g>
                  );
                })}

                {/* X-Axis Milestone Labels (e.g. 20 May, 15 Aug, 30 Nov) */}
                <text x={paddingX} y={svgHeight - 10} fill={isDark ? "#94A3B8" : "#94A3B8"} fontSize="11" fontWeight="600">
                  20 May
                </text>
                <text x={svgWidth / 2 - 15} y={svgHeight - 10} fill={isDark ? "#94A3B8" : "#94A3B8"} fontSize="11" fontWeight="600">
                  15 Aug
                </text>
                <text x={svgWidth - paddingX - 35} y={svgHeight - 10} fill={isDark ? "#94A3B8" : "#94A3B8"} fontSize="11" fontWeight="600">
                  30 Nov
                </text>
              </svg>

              {/* Hover Tooltip Box */}
              {hoveredSplinePoint && (
                <Paper
                  elevation={0}
                  sx={{
                    position: 'absolute',
                    top: Math.max(10, hoveredSplinePoint.y - 65),
                    left: Math.min(svgWidth - 140, Math.max(20, hoveredSplinePoint.x - 65)),
                    p: 1.25,
                    borderRadius: '12px',
                    backgroundColor: isDark ? '#1E2238' : '#1E2238',
                    color: '#FFFFFF',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                    pointerEvents: 'none',
                    zIndex: 20,
                  }}
                >
                  <Typography variant="caption" sx={{ fontSize: '0.7rem', opacity: 0.8, display: 'block' }}>
                    {hoveredSplinePoint.label}
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: '0.86rem' }}>
                    ${(hoveredSplinePoint.val1 * 1000).toLocaleString()} USD
                  </Typography>
                </Paper>
              )}
            </Box>

            {/* Bottom Legend */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, pt: 1, borderTop: '1px solid', borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 12, height: 4, borderRadius: 2, backgroundColor: '#3B82F6' }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  Current Cycle Volume
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 12, height: 4, borderRadius: 2, backgroundColor: '#06B6D4' }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  Previous Period Average
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Right: 4 Metric Blocks (Total Orders Bar Chart + New Customers + Top Coupons Donut + SLA Gauge) */}
        <Grid item xs={12} lg={4}>
          <Grid container spacing={2}>
            {/* 1. Total Orders Mini Bar Chart (Top Right from Image 2) */}
            <Grid item xs={12} sm={6} lg={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: '20px',
                  backgroundColor: isDark ? '#16192E' : '#FFFFFF',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                  height: '100%',
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ fontSize: '0.72rem' }}>
                      Total orders
                    </Typography>
                    <Typography variant="h6" fontWeight={800} color="text.primary" sx={{ lineHeight: 1.2 }}>
                      16,247
                    </Typography>
                  </Box>
                  <Chip
                    label="+3.2%"
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      backgroundColor: 'rgba(34, 197, 94, 0.15)',
                      color: '#22C55E',
                    }}
                  />
                </Box>

                {/* Mini Bar Chart SVG */}
                <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 48, pt: 1 }}>
                  {miniBarData.map((val, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        width: 8,
                        height: `${(val / 100) * 44}px`,
                        borderRadius: '3px',
                        backgroundColor: idx === miniBarData.length - 2 ? '#3B82F6' : isDark ? '#262D4A' : '#E2E8F0',
                        transition: 'all 0.2s ease',
                        '&:hover': { backgroundColor: '#6366F1', transform: 'scaleY(1.1)' },
                      }}
                    />
                  ))}
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem', display: 'block', mt: 0.5 }}>
                  Last 7 days volume
                </Typography>
              </Paper>
            </Grid>

            {/* 2. New Customers Sparkline Chart (Top Right from Image 2) */}
            <Grid item xs={12} sm={6} lg={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: '20px',
                  backgroundColor: isDark ? '#16192E' : '#FFFFFF',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                  height: '100%',
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ fontSize: '0.72rem' }}>
                      New customers
                    </Typography>
                    <Typography variant="h6" fontWeight={800} color="text.primary" sx={{ lineHeight: 1.2 }}>
                      354
                    </Typography>
                  </Box>
                  <Chip
                    label="+8.4%"
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      backgroundColor: 'rgba(59, 130, 246, 0.15)',
                      color: '#3B82F6',
                    }}
                  />
                </Box>

                {/* Mini Sparkline SVG */}
                <Box sx={{ width: '100%', height: 48, pt: 0.5 }}>
                  <svg width="100%" height="40" viewBox="0 0 100 40" preserveAspectRatio="none">
                    <path
                      d="M 0 30 Q 25 35 40 20 T 70 12 T 100 4"
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem', display: 'block', mt: 0.5 }}>
                  Last 7 days clients
                </Typography>
              </Paper>
            </Grid>

            {/* 3. Top Coupons Donut Progress Ring (Bottom Right from Image 2) */}
            <Grid item xs={12} sm={6} lg={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: '20px',
                  backgroundColor: isDark ? '#16192E' : '#FFFFFF',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ fontSize: '0.72rem' }}>
                  Top coupons
                </Typography>

                {/* Donut Radial Ring */}
                <Box sx={{ position: 'relative', width: 90, height: 90, mx: 'auto', my: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="90" height="90" viewBox="0 0 90 90">
                    {/* Background Track */}
                    <circle cx="45" cy="45" r={donutRadius} fill="none" stroke={isDark ? "rgba(255,255,255,0.08)" : "#E2E8F0"} strokeWidth="7" />
                    {/* Filled Progress Arc (72%) */}
                    <circle
                      cx="45"
                      cy="45"
                      r={donutRadius}
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="7"
                      strokeDasharray={donutCircumference}
                      strokeDashoffset={donutOffset}
                      strokeLinecap="round"
                      transform="rotate(-90 45 45)"
                    />
                  </svg>
                  <Typography variant="subtitle2" sx={{ position: 'absolute', fontWeight: 900, fontSize: '0.94rem' }}>
                    72%
                  </Typography>
                </Box>

                {/* Legend list */}
                <Box sx={{ fontSize: '0.68rem', color: 'text.secondary', display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Percentage discount</span>
                    <strong style={{ color: isDark ? '#F8FAFC' : '#1E2238' }}>72%</strong>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Fixed card discount</span>
                    <strong style={{ color: isDark ? '#F8FAFC' : '#1E2238' }}>18%</strong>
                  </Box>
                </Box>
              </Paper>
            </Grid>

            {/* 4. Paying vs Non-Paying Speedometer Arc Gauge (Bottom Right from Image 2) */}
            <Grid item xs={12} sm={6} lg={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: '20px',
                  backgroundColor: isDark ? '#16192E' : '#FFFFFF',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ fontSize: '0.72rem' }}>
                  Paying vs non-paying
                </Typography>

                {/* Semi-Circle Arc Speedometer */}
                <Box sx={{ position: 'relative', width: 100, height: 65, mx: 'auto', mt: 1, overflow: 'hidden', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                  <svg width="100" height="60" viewBox="0 0 100 55">
                    {/* Background Semi-Circle Track */}
                    <path
                      d="M 5 50 A 45 45 0 0 1 95 50"
                      fill="none"
                      stroke={isDark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}
                      strokeWidth="7"
                    />
                    {/* Filled Arc Gauge (84%) */}
                    <path
                      d="M 5 50 A 45 45 0 0 1 95 50"
                      fill="none"
                      stroke="#06B6D4"
                      strokeWidth="7"
                      strokeDasharray={arcCircumference}
                      strokeDashoffset={arcOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <Typography variant="subtitle2" sx={{ position: 'absolute', bottom: 2, fontWeight: 900, fontSize: '0.94rem' }}>
                    84%
                  </Typography>
                </Box>

                {/* Legend list */}
                <Box sx={{ fontSize: '0.68rem', color: 'text.secondary', display: 'flex', flexDirection: 'column', gap: 0.25, mt: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Regular accounts</span>
                    <strong style={{ color: isDark ? '#F8FAFC' : '#1E2238' }}>84%</strong>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Trial & enterprise</span>
                    <strong style={{ color: isDark ? '#F8FAFC' : '#1E2238' }}>16%</strong>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* 3. BOTTOM SECTION: Latest Reviews / Operational Records Table (Matching Image 2) */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: '24px',
          p: { xs: 2.5, sm: 3 },
          backgroundColor: isDark ? '#16192E' : '#FFFFFF',
          border: '1px solid',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
          boxShadow: isDark ? '0 8px 30px rgba(0,0,0,0.35)' : '0 6px 20px rgba(0,0,0,0.02)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', fontSize: '1.15rem' }}>
              Latest reviews
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
              Payment received across all global freight channels & client satisfaction
            </Typography>
          </Box>
          <Button
            variant="outlined"
            size="small"
            sx={{
              borderRadius: '20px',
              fontSize: '0.78rem',
              fontWeight: 700,
              textTransform: 'none',
              px: 2,
              py: 0.5,
              borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : '#E2E8F0',
              color: isDark ? '#F8FAFC' : '#0F172A',
            }}
          >
            View All Reviews
          </Button>
        </Box>

        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow
                sx={{
                  backgroundColor: isDark ? 'rgba(30, 41, 59, 0.5)' : '#FFFFFF',
                  borderBottom: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E5E7EB',
                }}
              >
                <TableCell sx={{ py: 1.75, px: 2, fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em', color: isDark ? '#94A3B8' : '#475569', textTransform: 'uppercase' }}>PRODUCT / CONSIGNMENT</TableCell>
                <TableCell sx={{ py: 1.75, px: 2, fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em', color: isDark ? '#94A3B8' : '#475569', textTransform: 'uppercase' }}>CUSTOMER</TableCell>
                <TableCell sx={{ py: 1.75, px: 2, fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em', color: isDark ? '#94A3B8' : '#475569', textTransform: 'uppercase' }}>RATING</TableCell>
                <TableCell sx={{ py: 1.75, px: 2, fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em', color: isDark ? '#94A3B8' : '#475569', textTransform: 'uppercase' }}>REVIEW</TableCell>
                <TableCell sx={{ py: 1.75, px: 2, fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em', color: isDark ? '#94A3B8' : '#475569', textTransform: 'uppercase' }}>STATUS</TableCell>
                <TableCell align="right" sx={{ py: 1.75, px: 2, fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em', color: isDark ? '#94A3B8' : '#475569', textTransform: 'uppercase' }}>TIME</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reviewsData.map((row) => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    borderBottom: '1px solid',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F1F5F9',
                    '&:last-child': { borderBottom: 'none' },
                    '&:hover': {
                      backgroundColor: isDark ? 'rgba(99, 102, 241, 0.06) !important' : '#F8FAFC !important',
                    },
                  }}
                >
                  {/* Product / Cargo */}
                  <TableCell sx={{ py: 1.75, px: 2, borderBottom: 'none' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '12px',
                          backgroundColor: isDark ? '#1E2238' : '#EEF2FF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'primary.main',
                        }}
                      >
                        <Inventory2OutlinedIcon sx={{ fontSize: 20 }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}>
                          {row.productName}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem', fontFamily: 'monospace' }}>
                          Manifest Ref: {row.trackingCode}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Customer */}
                  <TableCell sx={{ py: 1.75, px: 2, borderBottom: 'none' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Avatar sx={{ width: 30, height: 30, fontSize: '0.78rem', backgroundColor: '#3B82F6', fontWeight: 800 }}>
                        {row.customerAvatar}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        {row.customerName}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Rating Stars */}
                  <TableCell sx={{ py: 1.75, px: 2, borderBottom: 'none' }}>
                    <Rating value={row.rating} readOnly size="small" sx={{ color: '#F59E0B' }} />
                  </TableCell>

                  {/* Review Text */}
                  <TableCell sx={{ py: 1.75, px: 2, maxWidth: 320, borderBottom: 'none' }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem', lineHeight: 1.4 }}>
                      {row.reviewText}
                    </Typography>
                  </TableCell>

                  {/* Status */}
                  <TableCell sx={{ py: 1.75, px: 2, borderBottom: 'none' }}>
                    <Chip
                      label={row.status}
                      size="small"
                      sx={{
                        fontWeight: 800,
                        fontSize: '0.72rem',
                        height: 24,
                        borderRadius: '16px',
                        backgroundColor: row.status === 'Approved'
                          ? (isDark ? 'rgba(34, 197, 94, 0.18)' : '#DCFCE7')
                          : (isDark ? 'rgba(59, 130, 246, 0.18)' : '#DBEAFE'),
                        color: row.status === 'Approved' ? '#15803D' : '#1D4ED8',
                        border: row.status === 'Approved' ? '1px solid #BBF7D0' : '1px solid #BFDBFE',
                      }}
                    />
                  </TableCell>

                  {/* Time */}
                  <TableCell align="right" sx={{ py: 1.75, px: 2, color: 'text.secondary', fontSize: '0.78rem', fontWeight: 600, borderBottom: 'none' }}>
                    {row.time}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Paper>
    </Box>
  );
};

export default StatisticsChartsSection;

