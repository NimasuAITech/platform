/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    "@nimasu/ui",
    "@nimasu/types",
    "@nimasu/config",
    "@nimasu/db",
    "@nimasu/core-registry",
    "@nimasu/core-tenant",
    "@nimasu/platform-branding",
    "@nimasu/platform-feature-flags",
  ],
};

export default nextConfig;

