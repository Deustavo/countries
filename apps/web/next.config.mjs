// @ts-check

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Playwright usa 127.0.0.1; o celular, o endereço do computador na rede local.
  allowedDevOrigins: ['127.0.0.1', '192.168.*.*'],
};

export default nextConfig;
