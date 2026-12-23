'use client';

import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  InputBase,
  IconButton,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Avatar,
  Tooltip,
  useTheme,
} from '@mui/material';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import FilterListIcon from '@mui/icons-material/FilterList';
import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import TurnLeftIcon from '@mui/icons-material/TurnLeft';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import StarRateIcon from '@mui/icons-material/StarRate';
import AddIcon from '@mui/icons-material/Add';
import NearMeIcon from '@mui/icons-material/NearMe';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import PhoneInTalkIcon from '@mui/icons-material/PhoneInTalk';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useRouter } from 'next/navigation';

export interface ShipmentItem {
  id: string;
  shipmentNumber: string;
  status: 'In-transit' | 'Completed' | 'Prepared' | 'Failed';
  departureDate: string;
  arrivalDate: string;
  category: string;
  driverName: string;
  driverPhone: string;
  currentAddress: string;
  destinationAddress: string;
  distanceLeft: string;
  nextTurn: string;
  isFeaturedDark?: boolean;
}

const DEFAULT_SHIPMENTS: ShipmentItem[] = [
  {
    id: 's1',
    shipmentNumber: 'BH-2017287528',
    status: 'In-transit',
    departureDate: '12-2-26',
    arrivalDate: '17-2-26',
    category: 'Food',
    driverName: 'Mr. XX',
    driverPhone: '+1 (555) 234-8901',
    currentAddress: '3 Birrel Avenue',
    destinationAddress: 'Bayview Distribution Hub, Terminal 4',
    distanceLeft: '10 Mtr Left',
    nextTurn: 'Turn left',
    isFeaturedDark: true, // Featured Dark Navy card as in reference image
  },
  {
    id: 's2',
    shipmentNumber: 'BH-2017287529',
    status: 'Completed',
    departureDate: '10-2-26',
    arrivalDate: '14-2-26',
    category: 'Clothes',
    driverName: 'Mr. David Vance',
    driverPhone: '+1 (555) 876-1234',
    currentAddress: 'Jawaharlal Nehru Road',
    destinationAddress: 'Central Metro Fulfillment Hub',
    distanceLeft: 'Delivered',
    nextTurn: 'Arrived at gate',
  },
  {
    id: 's3',
    shipmentNumber: 'BH-2017287530',
    status: 'In-transit',
    departureDate: '12-2-26',
    arrivalDate: '17-2-26',
    category: 'Clothes',
    driverName: 'Mr. Marcus Sterling',
    driverPhone: '+1 (555) 432-9870',
    currentAddress: '86th Street, Junction 2',
    destinationAddress: 'Westside Logistics Park',
    distanceLeft: '450 Mtr Left',
    nextTurn: 'Continue straight',
  },
  {
    id: 's4',
    shipmentNumber: 'BH-2017287531',
    status: 'Failed',
    departureDate: '11-2-26',
    arrivalDate: '15-2-26',
    category: 'Electronics',
    driverName: 'Mr. Robert Chen',
    driverPhone: '+1 (555) 765-4321',
    currentAddress: '46th Street Crossway',
    destinationAddress: 'Skyport Cargo Terminal 2',
    distanceLeft: 'Delivery Halted',
    nextTurn: 'Awaiting dispatch clearance',
  },
  {
    id: 's5',
    shipmentNumber: 'BH-2017287532',
    status: 'Prepared',
    departureDate: '13-2-26',
    arrivalDate: '18-2-26',
    category: 'Pharma',
    driverName: 'Mr. Alex Walker',
    driverPhone: '+1 (555) 901-2345',
    currentAddress: 'Cold Chain Staging Bay 8',
    destinationAddress: 'North Metro Health Logistics',
    distanceLeft: 'Staged for Pickup',
    nextTurn: 'Loading dock 3',
  },
  {
    id: 's6',
    shipmentNumber: 'BH-2017287533',
    status: 'In-transit',
    departureDate: '13-2-26',
    arrivalDate: '19-2-26',
    category: 'Dry Cargo',
    driverName: 'Mr. Brian O’Connor',
    driverPhone: '+1 (555) 345-6789',
    currentAddress: '19th Avenue Bypass',
    destinationAddress: 'Eastgate Freight Hub',
    distanceLeft: '1.2 Km Left',
    nextTurn: 'Take highway exit 14B',
  },
];

// Delivery Truck Vector Illustration
const TruckIllustration: React.FC<{ isDarkBg?: boolean }> = ({ isDarkBg = false }) => (
  <svg width="68" height="34" viewBox="0 0 100 50" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g filter="drop-shadow(0 2px 4px rgba(0,0,0,0.15))">
      {/* Container Box */}
      <rect x="2" y="10" width="62" height="26" rx="3" fill={isDarkBg ? '#E2E8F0' : '#E2E8F0'} stroke={isDarkBg ? '#94A3B8' : '#CBD5E1'} strokeWidth="1.5" />
      {/* Container vertical grooves */}
      <line x1="16" y1="12" x2="16" y2="34" stroke={isDarkBg ? '#94A3B8' : '#CBD5E1'} strokeWidth="1" />
      <line x1="30" y1="12" x2="30" y2="34" stroke={isDarkBg ? '#94A3B8' : '#CBD5E1'} strokeWidth="1" />
      <line x1="44" y1="12" x2="44" y2="34" stroke={isDarkBg ? '#94A3B8' : '#CBD5E1'} strokeWidth="1" />
      {/* Cab Body */}
      <path d="M64 16 L80 16 L88 26 L88 36 L64 36 Z" fill={isDarkBg ? '#FFFFFF' : '#FFFFFF'} stroke={isDarkBg ? '#94A3B8' : '#94A3B8'} strokeWidth="1.5" />
      {/* Windshield */}
      <path d="M78 18 L86 26 L74 26 L74 18 Z" fill="#0EA5E9" opacity="0.8" />
      {/* Cab Door Line */}
      <line x1="74" y1="26" x2="74" y2="36" stroke="#94A3B8" strokeWidth="1" />
      {/* Bumper */}
      <rect x="88" y="32" width="4" height="4" rx="1" fill="#475569" />
      {/* Front Light */}
      <rect x="87" y="28" width="2" height="3" fill="#FACC15" />
      {/* Chassis */}
      <rect x="8" y="36" width="76" height="3" fill="#334155" />
      {/* Wheels */}
      <circle cx="16" cy="38" r="6" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
      <circle cx="16" cy="38" r="2.5" fill="#E2E8F0" />
      <circle cx="28" cy="38" r="6" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
      <circle cx="28" cy="38" r="2.5" fill="#E2E8F0" />
      <circle cx="78" cy="38" r="6" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
      <circle cx="78" cy="38" r="2.5" fill="#E2E8F0" />
    </g>
  </svg>
);

// "New Package" Card Big Hero Illustration
const NewPackageHeroIllustration: React.FC = () => (
  <Box sx={{ width: '100%', height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
    <svg width="180" height="95" viewBox="0 0 180 95" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Soft background glow hill */}
      <ellipse cx="90" cy="80" rx="75" ry="14" fill="#E0E7FF" opacity="0.6" />
      {/* Golden stars */}
      <g fill="#F59E0B">
        <path d="M22 28 L24 33 L29 33 L25 36 L27 41 L22 38 L17 41 L19 36 L15 33 L20 33 Z" transform="scale(0.85) translate(4, 5)" />
        <path d="M38 28 L40 33 L45 33 L41 36 L43 41 L38 38 L33 41 L35 36 L31 33 L36 33 Z" transform="scale(0.85) translate(14, 5)" />
        <path d="M54 28 L56 33 L61 33 L57 36 L59 41 L54 38 L49 41 L51 36 L47 33 L52 33 Z" transform="scale(0.85) translate(24, 5)" />
      </g>
      {/* Courier Van / Truck */}
      <rect x="42" y="38" width="58" height="34" rx="4" fill="#1E293B" />
      <path d="M100 48 L114 48 L124 58 L124 72 L100 72 Z" fill="#334155" />
      <path d="M112 50 L121 58 L108 58 L108 50 Z" fill="#38BDF8" opacity="0.8" />
      <circle cx="56" cy="74" r="8" fill="#0F172A" stroke="#94A3B8" strokeWidth="2.5" />
      <circle cx="56" cy="74" r="3" fill="#FFFFFF" />
      <circle cx="112" cy="74" r="8" fill="#0F172A" stroke="#94A3B8" strokeWidth="2.5" />
      <circle cx="112" cy="74" r="3" fill="#FFFFFF" />
      {/* Orange package box */}
      <rect x="130" y="52" width="22" height="20" rx="2" fill="#F97316" />
      <line x1="141" y1="52" x2="141" y2="72" stroke="#EA580C" strokeWidth="2" />
      <line x1="130" y1="62" x2="152" y2="62" stroke="#EA580C" strokeWidth="2" />
      {/* Red Map Pin */}
      <circle cx="148" cy="38" r="9" fill="#EF4444" />
      <circle cx="148" cy="38" r="3.5" fill="#FFFFFF" />
      <path d="M148 46 L144 38 L152 38 Z" fill="#EF4444" />
    </svg>
  </Box>
);

export const FleetDeliveryDashboard: React.FC = () => {
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [activeTab, setActiveTab] = useState<'All' | 'Prepared' | 'In-transit' | 'Completed' | 'Failed'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedShipment, setSelectedShipment] = useState<ShipmentItem>(DEFAULT_SHIPMENTS[0]);
  const [sortAsc, setSortAsc] = useState(true);

  // Quick Action Dialogs
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'driver'; text: string; time: string }>>([
    { sender: 'driver', text: 'Hi! Consignment loaded and leaving checkpoint.', time: '10:45 AM' },
    { sender: 'user', text: 'Acknowledged. Estimated ETA at 3 Birrel Ave?', time: '10:47 AM' },
    { sender: 'driver', text: 'Approaching right now, approximately 2 minutes out.', time: '10:50 AM' },
  ]);

  const filterTabs = [
    { label: 'All', count: 80 },
    { label: 'Prepared', count: 30 },
    { label: 'In-transit', count: 15 },
    { label: 'Completed', count: 10 },
    { label: 'Failed', count: 5 },
  ];

  const filteredShipments = useMemo(() => {
    let list = [...DEFAULT_SHIPMENTS];
    if (activeTab !== 'All') {
      list = list.filter((s) => s.status === activeTab);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (s) =>
          s.shipmentNumber.toLowerCase().includes(q) ||
          s.driverName.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.currentAddress.toLowerCase().includes(q)
      );
    }
    if (!sortAsc) {
      list.reverse();
    }
    return list;
  }, [activeTab, searchQuery, sortAsc]);

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;
    setChatHistory((prev) => [
      ...prev,
      { sender: 'user', text: chatMessage.trim(), time: 'Just now' },
    ]);
    setChatMessage('');
    setTimeout(() => {
      setChatHistory((prev) => [
        ...prev,
        { sender: 'driver', text: 'Roger that! Updating manifest status.', time: 'Just now' },
      ]);
    }, 1000);
  };

  return (
    <Box sx={{ width: '100%', pb: 4 }}>
      {/* Top Filter and Search Bar */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          mb: 3.5,
        }}
      >
        {/* Left: Filter Pills */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            overflowX: 'auto',
            pb: { xs: 1, md: 0 },
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {filterTabs.map((tab) => {
            const isSelected = activeTab === tab.label;
            return (
              <Box
                key={tab.label}
                onClick={() => setActiveTab(tab.label as any)}
                sx={{
                  px: 2.25,
                  py: 1.1,
                  borderRadius: '24px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  backgroundColor: isSelected
                    ? isDark
                      ? '#1E2238'
                      : '#FFFFFF'
                    : 'transparent',
                  color: isSelected
                    ? isDark
                      ? '#FFFFFF'
                      : '#1E2238'
                    : 'text.secondary',
                  border: isSelected
                    ? '1.5px solid'
                    : '1px solid transparent',
                  borderColor: isSelected
                    ? isDark
                      ? 'rgba(255, 255, 255, 0.2)'
                      : 'rgba(30, 34, 56, 0.15)'
                    : 'transparent',
                  boxShadow: isSelected
                    ? isDark
                      ? '0 4px 14px rgba(0, 0, 0, 0.4)'
                      : '0 4px 16px rgba(0, 0, 0, 0.05)'
                    : 'none',
                  '&:hover': {
                    color: 'text.primary',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                {tab.label}
                <Box
                  component="span"
                  sx={{
                    ml: 0.5,
                    fontWeight: isSelected ? 800 : 600,
                    opacity: isSelected ? 1 : 0.75,
                  }}
                >
                  ({tab.count})
                </Box>
              </Box>
            );
          })}
        </Box>

        {/* Right: Search, Sort, Filter Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {/* Rounded Search Input */}
          <Paper
            elevation={0}
            sx={{
              display: 'flex',
              alignItems: 'center',
              px: 2,
              py: 0.6,
              borderRadius: '24px',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#FFFFFF',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
              width: { xs: '100%', sm: 260 },
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            }}
          >
            <SearchOutlinedIcon sx={{ color: 'text.secondary', fontSize: 20, mr: 1 }} />
            <InputBase
              placeholder="Search order, items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                fontSize: '0.84rem',
                color: 'text.primary',
                width: '100%',
                fontWeight: 500,
              }}
            />
          </Paper>

          {/* Sort Button */}
          <Button
            variant="contained"
            onClick={() => setSortAsc(!sortAsc)}
            startIcon={<SwapVertIcon sx={{ fontSize: 18 }} />}
            sx={{
              borderRadius: '24px',
              backgroundColor: isDark ? '#1E2238' : '#1E2238',
              color: '#FFFFFF',
              px: 2,
              py: 0.9,
              fontSize: '0.82rem',
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(30, 34, 56, 0.25)',
              '&:hover': {
                backgroundColor: isDark ? '#2B3050' : '#2B3050',
                transform: 'translateY(-1px)',
              },
            }}
          >
            Sort
          </Button>

          {/* Add Filter Button */}
          <Button
            variant="contained"
            onClick={() => setActiveTab('All')}
            startIcon={<FilterListIcon sx={{ fontSize: 18 }} />}
            sx={{
              borderRadius: '24px',
              backgroundColor: isDark ? '#1E2238' : '#1E2238',
              color: '#FFFFFF',
              px: 2,
              py: 0.9,
              fontSize: '0.82rem',
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(30, 34, 56, 0.25)',
              '&:hover': {
                backgroundColor: isDark ? '#2B3050' : '#2B3050',
                transform: 'translateY(-1px)',
              },
            }}
          >
            Add filter
          </Button>
        </Box>
      </Box>

      {/* Main Grid: Left Column Cards + Right Column Live Map */}
      <Grid container spacing={3}>
        {/* Left Column: Shipment Cards Grid (65% width on desktop) */}
        <Grid item xs={12} lg={7.5}>
          <Grid container spacing={2.5}>
            {/* 1. "New Package" Hero Booking Card */}
            <Grid item xs={12} sm={6}>
              <Paper
                elevation={0}
                onClick={() => router.push('/shipments/new')}
                sx={{
                  p: 3,
                  borderRadius: '22px',
                  backgroundColor: isDark ? '#16192E' : '#FFFFFF',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
                  height: '100%',
                  minHeight: 250,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  textAlign: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                  boxShadow: isDark
                    ? '0 6px 25px rgba(0, 0, 0, 0.4)'
                    : '0 6px 20px rgba(0, 0, 0, 0.03)',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    borderColor: 'primary.main',
                    boxShadow: isDark
                      ? '0 12px 30px rgba(0, 0, 0, 0.6)'
                      : '0 12px 28px rgba(30, 34, 56, 0.08)',
                  },
                }}
              >
                <NewPackageHeroIllustration />
                <Box sx={{ mt: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      color: 'text.primary',
                      fontSize: '1.15rem',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    New Package
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    backgroundColor: isDark ? '#FFFFFF' : '#1E2238',
                    color: isDark ? '#1E2238' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mt: 1.5,
                    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.2)',
                    transition: 'transform 0.2s ease',
                    '&:hover': { transform: 'scale(1.1)' },
                  }}
                >
                  <AddIcon sx={{ fontSize: 22 }} />
                </Box>
              </Paper>
            </Grid>

            {/* 2. Shipment Cards */}
            {filteredShipments.map((s) => {
              const isSelected = selectedShipment.id === s.id;
              const isDarkCard = s.isFeaturedDark || (isDark && isSelected);

              return (
                <Grid item xs={12} sm={6} key={s.id}>
                  <Paper
                    elevation={0}
                    onClick={() => setSelectedShipment(s)}
                    sx={{
                      p: 2.75,
                      borderRadius: '22px',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                      backgroundColor: isDarkCard
                        ? '#1E2038' // Deep Midnight Indigo as in reference image
                        : isDark
                        ? '#16192E'
                        : '#FFFFFF',
                      color: isDarkCard ? '#FFFFFF' : 'text.primary',
                      border: isSelected
                        ? '2px solid'
                        : '1px solid',
                      borderColor: isSelected
                        ? isDarkCard
                          ? '#A3E635'
                          : 'primary.main'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.08)'
                        : 'rgba(0, 0, 0, 0.06)',
                      boxShadow: isDarkCard
                        ? '0 10px 30px rgba(14, 16, 32, 0.5)'
                        : isDark
                        ? '0 6px 20px rgba(0, 0, 0, 0.35)'
                        : '0 6px 20px rgba(0, 0, 0, 0.03)',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: isDarkCard
                          ? '0 14px 35px rgba(14, 16, 32, 0.7)'
                          : '0 12px 28px rgba(30, 34, 56, 0.08)',
                      },
                    }}
                  >
                    {/* Top Row: Truck + Shipment Number + Status Pill */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TruckIllustration isDarkBg={isDarkCard} />
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography
                          variant="caption"
                          sx={{
                            color: isDarkCard ? 'rgba(255, 255, 255, 0.65)' : 'text.secondary',
                            fontSize: '0.68rem',
                            display: 'block',
                            lineHeight: 1.1,
                          }}
                        >
                          Shipment number
                        </Typography>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 800,
                            color: isDarkCard ? '#FFFFFF' : 'text.primary',
                            fontSize: '0.88rem',
                            letterSpacing: '-0.01em',
                            mt: 0.25,
                            mb: 0.75,
                          }}
                        >
                          {s.shipmentNumber}
                        </Typography>

                        {/* Status Pill matching reference styling */}
                        {s.status === 'In-transit' && (
                          <Chip
                            label="In- transit"
                            size="small"
                            sx={{
                              backgroundColor: '#B4F032',
                              color: '#1A3A05',
                              fontWeight: 800,
                              fontSize: '0.72rem',
                              height: 22,
                              borderRadius: '12px',
                              px: 0.5,
                            }}
                          />
                        )}
                        {s.status === 'Completed' && (
                          <Chip
                            label="Completed"
                            size="small"
                            sx={{
                              backgroundColor: '#0284C7',
                              color: '#FFFFFF',
                              fontWeight: 800,
                              fontSize: '0.72rem',
                              height: 22,
                              borderRadius: '12px',
                              px: 0.5,
                            }}
                          />
                        )}
                        {s.status === 'Failed' && (
                          <Chip
                            label="Failed"
                            size="small"
                            sx={{
                              backgroundColor: '#EF4444',
                              color: '#FFFFFF',
                              fontWeight: 800,
                              fontSize: '0.72rem',
                              height: 22,
                              borderRadius: '12px',
                              px: 0.5,
                            }}
                          />
                        )}
                        {s.status === 'Prepared' && (
                          <Chip
                            label="Prepared"
                            size="small"
                            sx={{
                              backgroundColor: '#FDE047',
                              color: '#713F12',
                              fontWeight: 800,
                              fontSize: '0.72rem',
                              height: 22,
                              borderRadius: '12px',
                              px: 0.5,
                            }}
                          />
                        )}
                      </Box>
                    </Box>

                    {/* Middle Row: Departure, Vertical Timeline Route, Arrival & Category */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        py: 1.5,
                        my: 0.5,
                        borderTop: '1px solid',
                        borderBottom: '1px solid',
                        borderColor: isDarkCard ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                      }}
                    >
                      {/* Left: Departure and Arrival dates */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{
                              color: isDarkCard ? 'rgba(255, 255, 255, 0.6)' : 'text.secondary',
                              fontSize: '0.66rem',
                              display: 'block',
                            }}
                          >
                            Departure
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              color: isDarkCard ? '#FFFFFF' : 'text.primary',
                              fontSize: '0.84rem',
                            }}
                          >
                            {s.departureDate}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{
                              color: isDarkCard ? 'rgba(255, 255, 255, 0.6)' : 'text.secondary',
                              fontSize: '0.66rem',
                              display: 'block',
                            }}
                          >
                            Arrival
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              color: isDarkCard ? '#FFFFFF' : 'text.primary',
                              fontSize: '0.84rem',
                            }}
                          >
                            {s.arrivalDate}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Center: Vertical Route Waypoint Timeline */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', px: 2 }}>
                        {/* Start pin icon ▼ */}
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            backgroundColor: isDarkCard ? '#FFFFFF' : '#1E2238',
                            color: isDarkCard ? '#1E2238' : '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '9px',
                            fontWeight: 900,
                          }}
                        >
                          ▼
                        </Box>
                        {/* Vertical line with dashed track */}
                        <Box
                          sx={{
                            width: 1.5,
                            height: 32,
                            backgroundColor: isDarkCard ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                            my: 0.5,
                          }}
                        />
                        {/* Destination node ● */}
                        <Box
                          sx={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            border: '2px solid',
                            borderColor: isDarkCard ? '#FFFFFF' : '#1E2238',
                            backgroundColor: isDarkCard ? '#1E2038' : '#FFFFFF',
                          }}
                        />
                      </Box>

                      {/* Right: Category */}
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography
                          variant="caption"
                          sx={{
                            color: isDarkCard ? 'rgba(255, 255, 255, 0.6)' : 'text.secondary',
                            fontSize: '0.66rem',
                            display: 'block',
                          }}
                        >
                          Category
                        </Typography>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 800,
                            color: isDarkCard ? '#FFFFFF' : 'text.primary',
                            fontSize: '0.94rem',
                            mt: 0.25,
                          }}
                        >
                          {s.category}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Bottom Row: Driver Name + Call & Chat Buttons */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mt: 1.75,
                      }}
                    >
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{
                            color: isDarkCard ? 'rgba(255, 255, 255, 0.6)' : 'text.secondary',
                            fontSize: '0.66rem',
                            display: 'block',
                          }}
                        >
                          Driver
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 800,
                            color: isDarkCard ? '#FFFFFF' : 'text.primary',
                            fontSize: '0.86rem',
                          }}
                        >
                          {s.driverName}
                        </Typography>
                      </Box>

                      {/* Phone and Chat Action Buttons */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Tooltip title={`Call Driver (${s.driverName})`}>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShipment(s);
                              setCallModalOpen(true);
                            }}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: '10px',
                              backgroundColor: isDarkCard
                                ? 'rgba(255, 255, 255, 0.95)'
                                : isDark
                                ? 'rgba(255, 255, 255, 0.08)'
                                : '#1E2238',
                              color: isDarkCard
                                ? '#1E2038'
                                : isDark
                                ? '#FFFFFF'
                                : '#FFFFFF',
                              transition: 'all 0.18s ease',
                              '&:hover': {
                                transform: 'scale(1.1)',
                                backgroundColor: isDarkCard ? '#FFFFFF' : '#2D3254',
                              },
                            }}
                          >
                            <CallOutlinedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title={`Message Driver (${s.driverName})`}>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShipment(s);
                              setChatDrawerOpen(true);
                            }}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: '10px',
                              backgroundColor: isDarkCard
                                ? 'rgba(255, 255, 255, 0.95)'
                                : isDark
                                ? 'rgba(255, 255, 255, 0.08)'
                                : '#1E2238',
                              color: isDarkCard
                                ? '#1E2038'
                                : isDark
                                ? '#FFFFFF'
                                : '#FFFFFF',
                              transition: 'all 0.18s ease',
                              '&:hover': {
                                transform: 'scale(1.1)',
                                backgroundColor: isDarkCard ? '#FFFFFF' : '#2D3254',
                              },
                            }}
                          >
                            <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </Grid>

        {/* Right Column: Live Telematics GPS Map Panel (35% width on desktop) */}
        <Grid item xs={12} lg={4.5}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: '26px',
              overflow: 'hidden',
              position: 'relative',
              height: { xs: 450, lg: 580 },
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)',
              backgroundColor: isDark ? '#141728' : '#EBF0F5',
              boxShadow: isDark
                ? '0 12px 35px rgba(0, 0, 0, 0.5)'
                : '0 8px 30px rgba(0, 0, 0, 0.06)',
            }}
          >
            {/* Vector City Street Map Visualization */}
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 500 700"
              preserveAspectRatio="xMidYMid slice"
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            >
              {/* Map Background Base */}
              <rect width="500" height="700" fill={isDark ? '#151829' : '#F2F5F8'} />

              {/* City Blocks & Green Parks */}
              <rect x="20" y="20" width="100" height="90" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />
              <rect x="140" y="20" width="140" height="90" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />
              <rect x="300" y="20" width="180" height="90" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />

              <rect x="20" y="130" width="100" height="150" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />
              <rect x="140" y="130" width="180" height="150" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />
              <rect x="340" y="130" width="140" height="150" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />

              <rect x="20" y="300" width="100" height="180" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />
              <rect x="140" y="300" width="140" height="180" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />
              <rect x="300" y="300" width="180" height="180" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />

              <rect x="20" y="500" width="220" height="180" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />
              <rect x="260" y="500" width="220" height="180" rx="6" fill={isDark ? '#1B1E33' : '#FFFFFF'} />

              {/* Street Road Grid Lines */}
              <g stroke={isDark ? '#232842' : '#E2E8F0'} strokeWidth="18" strokeLinecap="round">
                {/* Horizontal Streets */}
                <line x1="0" y1="120" x2="500" y2="120" />
                <line x1="0" y1="290" x2="500" y2="290" />
                <line x1="0" y1="490" x2="500" y2="490" />
                {/* Vertical Avenues */}
                <line x1="130" y1="0" x2="130" y2="700" />
                <line x1="330" y1="0" x2="330" y2="700" />
                <line x1="45" y1="0" x2="45" y2="700" strokeWidth="8" />
                <line x1="410" y1="0" x2="410" y2="700" strokeWidth="8" />
              </g>

              {/* Street Names (matching user's reference image!) */}
              <text x="350" y="95" fill={isDark ? '#64748B' : '#94A3B8'} fontSize="13" fontWeight="600" letterSpacing="0.04em">
                3rd Ave
              </text>
              <text x="250" y="280" fill={isDark ? '#64748B' : '#94A3B8'} fontSize="13" fontWeight="600">
                86th St
              </text>
              <text x="360" y="580" fill={isDark ? '#64748B' : '#94A3B8'} fontSize="13" fontWeight="600">
                46th Street
              </text>
              <text x="360" y="620" fill={isDark ? '#64748B' : '#94A3B8'} fontSize="13" fontWeight="600">
                47th Street
              </text>
              <text
                x="200"
                y="140"
                fill={isDark ? '#64748B' : '#94A3B8'}
                fontSize="12"
                fontWeight="600"
                transform="rotate(90, 200, 140)"
              >
                Jawaharlal Nehru Road
              </text>
              <text
                x="115"
                y="180"
                fill={isDark ? '#64748B' : '#94A3B8'}
                fontSize="11"
                fontWeight="500"
                transform="rotate(-90, 115, 180)"
              >
                19th Avenue
              </text>
              <text
                x="30"
                y="240"
                fill={isDark ? '#64748B' : '#94A3B8'}
                fontSize="11"
                fontWeight="500"
                transform="rotate(-90, 30, 240)"
              >
                18th Avenue
              </text>
              <text x="25" y="470" fill={isDark ? '#64748B' : '#94A3B8'} fontSize="11" fontWeight="500">
                Police Training College
              </text>

              {/* Plotted GPS Navigation Route Line */}
              <path
                d="M400 100 L400 120 L330 120 L330 290 L260 290 L260 520 L360 520"
                fill="none"
                stroke="#6366F1"
                strokeWidth="5"
                strokeDasharray="8 6"
                opacity="0.85"
              />

              {/* Secondary destination beacon */}
              <circle cx="400" cy="100" r="16" fill={isDark ? 'rgba(99, 102, 241, 0.25)' : 'rgba(30, 34, 56, 0.15)'} />
              <circle cx="400" cy="100" r="8" fill="#1E2238" />

              {/* Live Vehicle Directional Navigation Marker 🧭 */}
              <g transform="translate(260, 520)">
                {/* Radar breathing wave */}
                <circle cx="0" cy="0" r="28" fill="rgba(30, 34, 56, 0.12)" />
                <circle cx="0" cy="0" r="18" fill="rgba(30, 34, 56, 0.2)" />
                {/* Dark circular directional pod */}
                <circle cx="0" cy="0" r="14" fill="#1E2238" stroke="#FFFFFF" strokeWidth="2.5" />
                {/* Direction arrow pointer */}
                <path d="M-4 5 L0 -7 L4 5 L0 3 Z" fill="#FFFFFF" transform="rotate(-45)" />
              </g>
            </svg>

            {/* Map Top-Right Re-center Quick Control */}
            <Box sx={{ position: 'absolute', top: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <IconButton
                size="small"
                onClick={() => setSelectedShipment(DEFAULT_SHIPMENTS[0])}
                sx={{
                  backgroundColor: isDark ? '#1E2238' : '#FFFFFF',
                  color: isDark ? '#FFFFFF' : '#1E2238',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                  '&:hover': { backgroundColor: isDark ? '#2B3050' : '#F8FAFC' },
                }}
              >
                <MyLocationIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Box>

            {/* Floating Navigation Direction Card (Exact replica from reference image!) */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 20,
                left: 20,
                right: 20,
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 2.25,
                  borderRadius: '20px',
                  backgroundColor: isDark ? 'rgba(22, 25, 46, 0.92)' : 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)',
                  boxShadow: isDark
                    ? '0 12px 35px rgba(0, 0, 0, 0.6)'
                    : '0 12px 30px rgba(0, 0, 0, 0.08)',
                  animation: 'fadeInUp 0.3s ease',
                }}
              >
                {/* Turn Instruction Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: isDark ? '#94A3B8' : '#64748B',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                    }}
                  >
                    {selectedShipment.nextTurn}
                  </Typography>
                  <TurnLeftIcon
                    sx={{
                      fontSize: 20,
                      color: 'primary.main',
                      transform: 'rotate(180deg) scaleX(-1)', // Curved turn arrow icon
                    }}
                  />
                </Box>

                {/* Bold Street Address */}
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 900,
                    color: 'text.primary',
                    fontSize: '1.25rem',
                    letterSpacing: '-0.02em',
                    lineHeight: 1.2,
                  }}
                >
                  {selectedShipment.currentAddress}
                </Typography>

                {/* Distance Remaining */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.75 }}>
                  <PlaceOutlinedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 700,
                      fontSize: '0.74rem',
                    }}
                  >
                    {selectedShipment.distanceLeft}
                  </Typography>
                </Box>
              </Paper>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Driver Call Modal */}
      <Dialog
        open={callModalOpen}
        onClose={() => setCallModalOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '24px',
            p: 2,
            maxWidth: 380,
            width: '100%',
            textAlign: 'center',
            backgroundColor: isDark ? '#16192E' : '#FFFFFF',
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.2rem', pb: 0 }}>
          Direct Dispatch Call
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                backgroundColor: '#1E2238',
                color: '#FFFFFF',
                fontSize: '1.4rem',
                fontWeight: 900,
                boxShadow: '0 8px 25px rgba(30, 34, 56, 0.3)',
              }}
            >
              {selectedShipment.driverName[0]}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={800}>
                {selectedShipment.driverName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedShipment.driverPhone}
              </Typography>
              <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 700, display: 'block', mt: 0.5 }}>
                • Active Vehicle Telemetry Connected
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 1.5, pb: 2 }}>
          <Button
            variant="outlined"
            onClick={() => setCallModalOpen(false)}
            sx={{ borderRadius: '20px', textTransform: 'none', px: 3 }}
          >
            End
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<PhoneInTalkIcon />}
            onClick={() => setCallModalOpen(false)}
            sx={{ borderRadius: '20px', textTransform: 'none', px: 3, fontWeight: 700 }}
          >
            Connect Call
          </Button>
        </DialogActions>
      </Dialog>

      {/* Driver Message / Chat Modal */}
      <Dialog
        open={chatDrawerOpen}
        onClose={() => setChatDrawerOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: '24px',
            p: 1.5,
            maxWidth: 440,
            width: '100%',
            backgroundColor: isDark ? '#16192E' : '#FFFFFF',
          },
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ width: 36, height: 36, backgroundColor: '#1E2238', color: '#FFFFFF', fontSize: '0.85rem' }}>
              {selectedShipment.driverName[0]}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={800}>
                {selectedShipment.driverName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {selectedShipment.shipmentNumber}
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={() => setChatDrawerOpen(false)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ py: 2 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.25,
              maxHeight: 260,
              overflowY: 'auto',
              pr: 1,
            }}
          >
            {chatHistory.map((msg, i) => (
              <Box
                key={i}
                sx={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  p: 1.5,
                  borderRadius: msg.sender === 'user' ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                  backgroundColor: msg.sender === 'user'
                    ? '#1E2238'
                    : isDark
                    ? 'rgba(255, 255, 255, 0.08)'
                    : '#F1F5F9',
                  color: msg.sender === 'user' ? '#FFFFFF' : 'text.primary',
                }}
              >
                <Typography variant="body2" sx={{ fontSize: '0.84rem' }}>
                  {msg.text}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: '0.65rem',
                    color: msg.sender === 'user' ? 'rgba(255, 255, 255, 0.6)' : 'text.secondary',
                    display: 'block',
                    textAlign: 'right',
                    mt: 0.25,
                  }}
                >
                  {msg.time}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Type dispatch instructions..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendMessage();
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
            />
            <IconButton
              color="primary"
              onClick={handleSendMessage}
              sx={{ backgroundColor: '#1E2238', color: '#FFFFFF', '&:hover': { backgroundColor: '#2B3050' } }}
            >
              <SendIcon fontSize="small" />
            </IconButton>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default FleetDeliveryDashboard;

