import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },

    experimental: {
        serverActions: {
            allowedOrigins: [
                "localhost:3000",
                "upgraded-adventure-44g4gxgpgwqhqx5g-3000.app.github.dev",
            ],
        },
    },
};

export default nextConfig;
