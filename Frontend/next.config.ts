import path from "node:path";
import fs from "node:fs";
import type { NextConfig } from "next";

const monorepoRoot = path.resolve(__dirname, "..");
const isMonorepo =
  fs.existsSync(path.join(monorepoRoot, "package.json")) &&
  fs.existsSync(path.join(monorepoRoot, "Frontend"));

const nextConfig: NextConfig = {
  ...(isMonorepo ? { turbopack: { root: monorepoRoot } } : {}),
};

export default nextConfig;