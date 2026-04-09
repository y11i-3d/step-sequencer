import os from "os";
import type { NextConfig } from "next";

const lanIPs = Object.values(os.networkInterfaces())
  .flat()
  .filter((addr) => addr?.family === "IPv4" && !addr.internal)
  .map((addr) => addr!.address);

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/step-sequencer",
  allowedDevOrigins: lanIPs,
  devIndicators: false,
};

export default nextConfig;
