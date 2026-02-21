/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [ 
      { 
        protocol: "https",
        hostname: "trio-media.s3.ap-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "trio-data.s3.eu-north-1.amazonaws.com",
      },
    ],
  },
};

module.exports = nextConfig;
