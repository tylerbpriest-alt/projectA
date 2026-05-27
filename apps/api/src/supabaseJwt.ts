import * as jose from "jose";
import { getConfig } from "./env.js";

function getJwtIssuer(): string {
  const base = getConfig().supabaseUrl.replace(/\/+$/, "");
  return `${base}/auth/v1`;
}

export async function verifySupabaseJwt(token: string): Promise<jose.JWTPayload> {
  const secret = new TextEncoder().encode(getConfig().supabaseJwtSecret);
  const { payload } = await jose.jwtVerify(token, secret, {
    algorithms: ["HS256"],
    issuer: getJwtIssuer(),
  });
  return payload;
}
