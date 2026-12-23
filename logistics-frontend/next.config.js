/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  transpilePackages: ['@mui/material', '@mui/system', '@mui/icons-material'],
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1',
    NEXT_PUBLIC_APP_NAME: 'Enterprise Logistics Platform',
  },
};

module.exports = nextConfig;
