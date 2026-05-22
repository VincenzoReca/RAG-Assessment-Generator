/** @type {import('next').NextConfig} */
const nextConfig = {
    serverExternalPackages: ['pdf.js-extract', 'better-sqlite3', '@napi-rs/canvas'],
};

export default nextConfig;