/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8080/:path*', // Proxy to backend
      },
    ];
  },
  images: {
    domains: ['localhost'],
  },
  reactCompiler: true,
};

export default nextConfig;
