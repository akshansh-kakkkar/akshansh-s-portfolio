const config = {
  serverExternalPackages: ["cloudinary", "file-type"],
  devIndicators: false,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
          "Content-Security-Policy":
            "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};
export default config;
