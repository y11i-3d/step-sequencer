import { readFileSync } from "fs";
import os from "os";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import type { NextConfig } from "next";

const libPkg = JSON.parse(
  readFileSync(
    resolve(dirname(fileURLToPath(import.meta.url)), "../lib/package.json"),
    "utf-8",
  ),
) as {
  name: string;
  description: string;
  repository: string;
  homepage: string;
};

const repoUrl = libPkg.repository.startsWith("github:")
  ? `https://github.com/${libPkg.repository.slice("github:".length)}`
  : libPkg.repository;

const lanIPs = Object.values(os.networkInterfaces())
  .flat()
  .filter((addr) => addr?.family === "IPv4" && !addr.internal)
  .map((addr) => addr!.address);

const basePath = "/step-sequencer";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  allowedDevOrigins: lanIPs,
  devIndicators: false,
  env: {
    BASE_PATH: basePath,
    PACKAGE_NAME: libPkg.name,
    PACKAGE_DESCRIPTION: libPkg.description,
    PACKAGE_HOMEPAGE: libPkg.homepage,
    PACKAGE_REPOSITORY_URL: repoUrl,
  },
  ...(process.env.NODE_ENV === "development" && {
    async redirects() {
      return [
        {
          source: "/",
          destination: "/step-sequencer",
          permanent: false,
          basePath: false,
        },
      ];
    },
  }),
};

export default nextConfig;
