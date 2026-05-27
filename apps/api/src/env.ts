import "dotenv/config";

export type AppConfig = {
  databaseUrl: string;
  supabaseUrl: string;
  supabaseJwtSecret: string;
  supabaseServiceRoleKey: string;
  resendApiKey: string;
  nodeEnv: string;
  port: number;
  superAdminEmail: string;
  corsOrigins: string[];
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

function parsePort(): number {
  const raw = process.env.PORT;
  if (raw !== undefined && /^\d+$/.test(raw)) {
    return Number.parseInt(raw, 10);
  }
  return 10000;
}

function parseCorsOrigins(raw: string): string[] {
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

let cached: AppConfig | null = null;

export function loadEnv(): AppConfig {
  if (cached) {
    return cached;
  }

  const corsRaw = requireEnv("CORS_ORIGIN");
  const corsOrigins = parseCorsOrigins(corsRaw);

  cached = {
    databaseUrl: requireEnv("DATABASE_URL"),
    supabaseUrl: requireEnv("SUPABASE_URL"),
    supabaseJwtSecret: requireEnv("SUPABASE_JWT_SECRET"),
    supabaseServiceRoleKey: requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    resendApiKey: requireEnv("RESEND_API_KEY"),
    nodeEnv: process.env.NODE_ENV?.trim() || "development",
    port: parsePort(),
    superAdminEmail: requireEnv("SUPER_ADMIN_EMAIL").toLowerCase(),
    corsOrigins,
  };

  return cached;
}

export function getConfig(): AppConfig {
  if (!cached) {
    throw new Error("loadEnv() must be called before getConfig()");
  }
  return cached;
}
