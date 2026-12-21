import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['mongoose', 'mongodb-memory-server'],
  poweredByHeader: false
};

export default nextConfig;
