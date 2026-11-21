import path from "node:path";

try {
  process.loadEnvFile(path.resolve(process.cwd(), ".env"));
} catch {
  // CI may provide environment variables directly.
}

process.env.INQUIRY_RATE_LIMIT_PER_HOUR ??= "20";
