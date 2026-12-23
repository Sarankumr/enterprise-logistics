'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Chip,
  Tooltip,
  Grid,
  useTheme,
} from '@mui/material';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import CropFreeIcon from '@mui/icons-material/CropFree';
import PublicIcon from '@mui/icons-material/Public';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import AnchorIcon from '@mui/icons-material/Anchor';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';

interface TerritoryInfo {
  id: string;
  name: string;
  flag: string;
  activeShipments: number;
  portsCount: number;
  airportsCount: number;
  avgClearanceDays: string;
  onTimeRate: string;
  primaryTrade: string;
}

const COVERED_TERRITORIES: Record<string, TerritoryInfo> = {
  usa: {
    id: 'usa',
    name: 'United States',
    flag: '🇺🇸',
    activeShipments: 34,
    portsCount: 8,
    airportsCount: 14,
    avgClearanceDays: '1.2 Days',
    onTimeRate: '99.4%',
    primaryTrade: 'Electronics, Automotive, General Cargo',
  },
  russia: {
    id: 'russia',
    name: 'Eurasia & Trans-Siberian Corridor',
    flag: '🌐',
    activeShipments: 18,
    portsCount: 4,
    airportsCount: 8,
    avgClearanceDays: '2.4 Days',
    onTimeRate: '97.8%',
    primaryTrade: 'Industrial Heavy Machinery, Raw Materials',
  },
  australia: {
    id: 'australia',
    name: 'Australia & New Zealand',
    flag: '🇦🇺',
    activeShipments: 12,
    portsCount: 5,
    airportsCount: 6,
    avgClearanceDays: '1.5 Days',
    onTimeRate: '99.1%',
    primaryTrade: 'Agriculture, Mining Freight, Cold Chain',
  },
  indonesia: {
    id: 'indonesia',
    name: 'Southeast Asia Hubs (ID, SG, MY)',
    flag: '🇮🇩',
    activeShipments: 22,
    portsCount: 9,
    airportsCount: 11,
    avgClearanceDays: '1.1 Days',
    onTimeRate: '98.9%',
    primaryTrade: 'Textiles, Semiconductors, FMCG Food',
  },
  europe: {
    id: 'europe',
    name: 'European Union & UK Corridor',
    flag: '🇪🇺',
    activeShipments: 28,
    portsCount: 7,
    airportsCount: 12,
    avgClearanceDays: '1.0 Days',
    onTimeRate: '99.6%',
    primaryTrade: 'Pharmaceuticals, Precision Instruments',
  },
  india: {
    id: 'india',
    name: 'South Asia & Indian Ocean Hub',
    flag: '🇮🇳',
    activeShipments: 19,
    portsCount: 6,
    airportsCount: 8,
    avgClearanceDays: '1.8 Days',
    onTimeRate: '98.2%',
    primaryTrade: 'Apparel, Engineering Goods, Chemicals',
  },
};

export const GlobalCoverageMap: React.FC = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [hoveredTerritory, setHoveredTerritory] = useState<TerritoryInfo | null>(null);
  const [selectedTerritory, setSelectedTerritory] = useState<TerritoryInfo>(COVERED_TERRITORIES.usa);
  const [activeRegionFilter, setActiveRegionFilter] = useState<string>('all');

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 2.0));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.85));
  const handleResetZoom = () => {
    setZoomLevel(1);
    setSelectedTerritory(COVERED_TERRITORIES.usa);
  };

  const activeCountryColor = '#22C55E'; // Vibrant emerald green from Image 1
  const activeCountryHoverColor = '#4ADE80';
  const defaultLandColor = isDark ? '#22263C' : '#E2E8F0';
  const defaultStrokeColor = isDark ? '#16192E' : '#FFFFFF';

  const currentDisplay = hoveredTerritory || selectedTerritory;

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: '24px',
        p: { xs: 2.5, sm: 3.5 },
        backgroundColor: isDark ? '#16192E' : '#FFFFFF',
        border: '1px solid',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
        boxShadow: isDark
          ? '0 12px 35px rgba(0, 0, 0, 0.45)'
          : '0 8px 30px rgba(0, 0, 0, 0.03)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Title & Subtitle matching Image 1 */}
      <Box sx={{ mb: 2.5 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 800,
            color: 'text.primary',
            letterSpacing: '-0.02em',
            fontSize: '1.35rem',
          }}
        >
          World Map
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            mt: 0.35,
            fontSize: '0.85rem',
          }}
        >
          Map of the distribution of users around the world & real-time global freight coverage
        </Typography>
      </Box>

      {/* Map Container Viewport */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          minHeight: { xs: 280, sm: 380, md: 440 },
          borderRadius: '18px',
          backgroundColor: isDark ? '#121424' : '#F8FAFC',
          border: '1px solid',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Zoom Controls (matching top-left dark buttons from Image 1) */}
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            left: 16,
            zIndex: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
            backgroundColor: '#1E2238',
            p: 0.5,
            borderRadius: '10px',
            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
          }}
        >
          <Tooltip title="Reset Map View" placement="right">
            <IconButton
              size="small"
              onClick={handleResetZoom}
              sx={{ color: '#FFFFFF', p: 0.7, '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.15)' } }}
            >
              <CropFreeIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Zoom In" placement="right">
            <IconButton
              size="small"
              onClick={handleZoomIn}
              sx={{ color: '#FFFFFF', p: 0.7, '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.15)' } }}
            >
              <ZoomInIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Zoom Out" placement="right">
            <IconButton
              size="small"
              onClick={handleZoomOut}
              sx={{ color: '#FFFFFF', p: 0.7, '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.15)' } }}
            >
              <ZoomOutIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Live Hover Territory Floating Inspection Card */}
        {currentDisplay && (
          <Paper
            elevation={0}
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              zIndex: 10,
              p: 2,
              borderRadius: '16px',
              backgroundColor: isDark ? 'rgba(22, 25, 46, 0.94)' : 'rgba(255, 255, 255, 0.96)',
              backdropFilter: 'blur(16px)',
              border: '1px solid',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)',
              boxShadow: isDark ? '0 10px 30px rgba(0, 0, 0, 0.5)' : '0 10px 25px rgba(0, 0, 0, 0.06)',
              maxWidth: 290,
              width: '100%',
              animation: 'fadeInUp 0.25s ease',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography sx={{ fontSize: 20 }}>{currentDisplay.flag}</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '0.92rem', color: 'text.primary' }}>
                  {currentDisplay.name}
                </Typography>
              </Box>
              <Chip
                label="ACTIVE"
                size="small"
                sx={{
                  backgroundColor: '#22C55E',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '0.65rem',
                  height: 20,
                  px: 0.5,
                }}
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderTop: '1px solid', borderBottom: '1px solid', borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)', my: 0.75 }}>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', display: 'block' }}>
                  Shipments
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {currentDisplay.activeShipments} Active
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', display: 'block' }}>
                  Clearance
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'success.main' }}>
                  {currentDisplay.avgClearanceDays}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', display: 'block' }}>
                  On-Time SLA
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                  {currentDisplay.onTimeRate}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AnchorIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                  {currentDisplay.portsCount} Ports
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FlightTakeoffIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                  {currentDisplay.airportsCount} Air Hubs
                </Typography>
              </Box>
            </Box>
          </Paper>
        )}

        {/* Scalable High-Fidelity SVG World Map */}
        <Box
          sx={{
            width: '100%',
            height: '100%',
            transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: `scale(${zoomLevel})`,
            transformOrigin: 'center center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'grab',
          }}
        >
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 1000 500"
            preserveAspectRatio="xMidYMid meet"
            style={{ maxWidth: '100%', height: 'auto', maxHeight: 440 }}
          >
            {/* World Ocean Grid Lines (Latitudes & Longitudes) */}
            <g stroke={isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)'} strokeWidth="1">
              <line x1="0" y1="125" x2="1000" y2="125" />
              <line x1="0" y1="250" x2="1000" y2="250" />
              <line x1="0" y1="375" x2="1000" y2="375" />
              <line x1="250" y1="0" x2="250" y2="500" />
              <line x1="500" y1="0" x2="500" y2="500" />
              <line x1="750" y1="0" x2="750" y2="500" />
            </g>

            {/* 1. NORTH AMERICA: Canada & Greenland (Neutral) */}
            <g id="canada_greenland">
              {/* Greenland */}
              <path
                d="M320 40 L380 45 L370 85 L330 90 L315 65 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
              {/* Canada */}
              <path
                d="M120 70 L260 65 L275 110 L250 140 L160 145 L115 115 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
            </g>

            {/* 2. USA & ALASKA (ACTIVE COVERAGE - GREEN as in Image 1!) */}
            <g
              id="usa"
              onClick={() => setSelectedTerritory(COVERED_TERRITORIES.usa)}
              onMouseEnter={() => setHoveredTerritory(COVERED_TERRITORIES.usa)}
              onMouseLeave={() => setHoveredTerritory(null)}
              style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
            >
              {/* Alaska */}
              <path
                d="M45 100 L115 100 L115 130 L90 145 L50 135 Z"
                fill={currentDisplay.id === 'usa' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.5"
              />
              {/* Continental USA */}
              <path
                d="M160 145 L270 145 L300 170 L275 220 L240 230 L220 205 L170 215 L155 160 Z"
                fill={currentDisplay.id === 'usa' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.5"
                filter="drop-shadow(0 2px 8px rgba(34, 197, 94, 0.4))"
              />
            </g>

            {/* 3. MEXICO & CENTRAL AMERICA (Neutral) */}
            <g id="central_america">
              <path
                d="M170 215 L220 215 L235 255 L215 285 L190 250 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
            </g>

            {/* 4. SOUTH AMERICA (Neutral base) */}
            <g id="south_america">
              <path
                d="M260 260 L330 270 L380 310 L350 380 L310 440 L280 440 L260 350 L240 280 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
            </g>

            {/* 5. EUROPE (ACTIVE COVERAGE) */}
            <g
              id="europe"
              onClick={() => setSelectedTerritory(COVERED_TERRITORIES.europe)}
              onMouseEnter={() => setHoveredTerritory(COVERED_TERRITORIES.europe)}
              onMouseLeave={() => setHoveredTerritory(null)}
              style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
            >
              {/* UK & Ireland */}
              <path
                d="M465 110 L480 110 L480 135 L465 135 Z"
                fill={currentDisplay.id === 'europe' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1"
              />
              {/* Scandinavia */}
              <path
                d="M510 65 L550 70 L535 120 L510 110 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1"
              />
              {/* Western & Central Europe */}
              <path
                d="M485 130 L550 130 L545 180 L495 185 L480 155 Z"
                fill={currentDisplay.id === 'europe' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
            </g>

            {/* 6. RUSSIA / EURASIA (ACTIVE COVERAGE - BIG GREEN as in Image 1!) */}
            <g
              id="russia_eurasia"
              onClick={() => setSelectedTerritory(COVERED_TERRITORIES.russia)}
              onMouseEnter={() => setHoveredTerritory(COVERED_TERRITORIES.russia)}
              onMouseLeave={() => setHoveredTerritory(null)}
              style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
            >
              <path
                d="M550 90 L880 90 L955 120 L870 170 L825 150 L770 180 L680 160 L570 180 L550 130 Z"
                fill={currentDisplay.id === 'russia' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.5"
                filter="drop-shadow(0 2px 10px rgba(34, 197, 94, 0.45))"
              />
            </g>

            {/* 7. MIDDLE EAST & CENTRAL ASIA (Neutral) */}
            <g id="middle_east">
              <path
                d="M560 190 L630 190 L630 240 L580 260 L550 220 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
            </g>

            {/* 8. AFRICA (Neutral base) */}
            <g id="africa">
              <path
                d="M470 200 L560 200 L585 260 L550 350 L520 420 L480 380 L440 280 L445 220 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
              {/* Madagascar */}
              <path
                d="M595 360 L610 365 L600 405 L590 395 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1"
              />
            </g>

            {/* 9. SOUTH ASIA: INDIA (ACTIVE HUB) */}
            <g
              id="india"
              onClick={() => setSelectedTerritory(COVERED_TERRITORIES.india)}
              onMouseEnter={() => setHoveredTerritory(COVERED_TERRITORIES.india)}
              onMouseLeave={() => setHoveredTerritory(null)}
              style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
            >
              <path
                d="M660 200 L710 200 L735 240 L695 300 L665 240 Z"
                fill={currentDisplay.id === 'india' ? activeCountryHoverColor : defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
            </g>

            {/* 10. EAST ASIA: China, Japan, Korea (Neutral / Active routes) */}
            <g id="east_asia">
              <path
                d="M710 170 L820 170 L830 220 L780 260 L710 230 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
              {/* Japan */}
              <path
                d="M860 175 L875 175 L865 220 L850 205 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1"
              />
            </g>

            {/* 11. SOUTHEAST ASIA: Indonesia & Islands (ACTIVE COVERAGE - GREEN as in Image 1!) */}
            <g
              id="indonesia"
              onClick={() => setSelectedTerritory(COVERED_TERRITORIES.indonesia)}
              onMouseEnter={() => setHoveredTerritory(COVERED_TERRITORIES.indonesia)}
              onMouseLeave={() => setHoveredTerritory(null)}
              style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
            >
              {/* Sumatra / Java / Borneo */}
              <path
                d="M720 280 L765 305 L790 310 L750 325 L720 300 Z"
                fill={currentDisplay.id === 'indonesia' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.5"
                filter="drop-shadow(0 2px 6px rgba(34, 197, 94, 0.4))"
              />
              <path
                d="M755 285 L785 285 L785 305 L760 305 Z"
                fill={currentDisplay.id === 'indonesia' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.2"
              />
              {/* Papua New Guinea */}
              <path
                d="M815 300 L840 305 L830 325 L810 320 Z"
                fill={currentDisplay.id === 'indonesia' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1"
              />
            </g>

            {/* 12. AUSTRALIA & NEW ZEALAND (ACTIVE COVERAGE - BIG GREEN as in Image 1!) */}
            <g
              id="australia"
              onClick={() => setSelectedTerritory(COVERED_TERRITORIES.australia)}
              onMouseEnter={() => setHoveredTerritory(COVERED_TERRITORIES.australia)}
              onMouseLeave={() => setHoveredTerritory(null)}
              style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
            >
              {/* Australia continent */}
              <path
                d="M765 340 L845 330 L870 380 L845 435 L780 430 L760 380 Z"
                fill={currentDisplay.id === 'australia' ? activeCountryHoverColor : activeCountryColor}
                stroke={defaultStrokeColor}
                strokeWidth="1.5"
                filter="drop-shadow(0 2px 10px rgba(34, 197, 94, 0.45))"
              />
              {/* Tasmania */}
              <circle cx="850" cy="450" r="4" fill={activeCountryColor} />
              {/* New Zealand */}
              <path
                d="M900 420 L915 420 L905 455 L895 440 Z"
                fill={defaultLandColor}
                stroke={defaultStrokeColor}
                strokeWidth="1"
              />
            </g>

            {/* Live Telematics Arcs connecting Global Hubs */}
            <g stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6">
              {/* USA to Europe */}
              <path d="M260 170 Q 370 100 485 140" fill="none" />
              {/* Europe to Asia */}
              <path d="M540 140 Q 640 120 720 180" fill="none" />
              {/* Asia to Australia */}
              <path d="M760 290 Q 790 315 815 350" fill="none" />
              {/* USA to Asia (Trans-Pacific) */}
              <path d="M170 180 Q 80 150 50 150" fill="none" />
              <path d="M950 150 Q 880 180 820 190" fill="none" />
            </g>
          </svg>
        </Box>
      </Box>

      {/* Bottom Territory Breakdown Chips */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          mt: 2.5,
          pt: 2,
          borderTop: '1px solid',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', mr: 0.5, letterSpacing: '0.04em' }}>
            REGIONAL HUBS:
          </Typography>
          {Object.values(COVERED_TERRITORIES).map((territory) => {
            const isSelected = selectedTerritory.id === territory.id;
            return (
              <Chip
                key={territory.id}
                icon={<Box component="span" sx={{ fontSize: 13, ml: 0.5 }}>{territory.flag}</Box>}
                label={`${territory.name.split(' ')[0]} (${territory.activeShipments})`}
                onClick={() => setSelectedTerritory(territory)}
                size="small"
                sx={{
                  fontWeight: isSelected ? 800 : 600,
                  fontSize: '0.74rem',
                  cursor: 'pointer',
                  borderRadius: '16px',
                  backgroundColor: isSelected
                    ? '#22C55E'
                    : isDark
                    ? 'rgba(255, 255, 255, 0.06)'
                    : '#F1F5F9',
                  color: isSelected
                    ? '#FFFFFF'
                    : 'text.primary',
                  boxShadow: isSelected ? '0 2px 8px rgba(34, 197, 94, 0.35)' : 'none',
                  '&:hover': {
                    backgroundColor: isSelected ? '#16A34A' : isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0',
                  },
                }}
              />
            );
          })}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#22C55E' }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
              Covered Service Zone
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: isDark ? '#22263C' : '#E2E8F0' }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
              Standard Partner Corridor
            </Typography>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default GlobalCoverageMap;

