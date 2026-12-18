import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'SVE REWARDS – SRI VASAVI ENTERPRISE',
    short_name: 'SVE REWARDS',
    description: 'Customer Loyalty & Digital Coupon Management System for SRI VASAVI ENTERPRISE (JAKKARAMAYA SHOP)',
    start_url: '/',
    display: 'standalone',
    background_color: '#0A192F',
    theme_color: '#0A192F',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '64x64 32x32 24x24 16x16',
        type: 'image/x-icon',
      },
    ],
  };
}
