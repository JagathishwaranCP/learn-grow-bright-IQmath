import type { D1Database } from "@cloudflare/workers-types";
import { getRequest } from "@tanstack/react-start/server";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isD1Database(value: unknown): value is D1Database {
  return isRecord(value) && typeof value["prepare"] === "function";
}

function readString(source: Record<string, unknown>, key: string) {
  const value = source[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function cloudflareEnvFromRequest(): Record<string, unknown> | null {
  const request: unknown = getRequest();
  if (!isRecord(request)) return null;
  const runtime = request["runtime"];
  if (!isRecord(runtime)) return null;
  const cloudflare = runtime["cloudflare"];
  if (!isRecord(cloudflare)) return null;
  const env = cloudflare["env"];
  return isRecord(env) ? env : null;
}

async function localPlatformEnv(): Promise<Record<string, unknown> | null> {
  if (typeof process === "undefined" || !process.versions?.node) return null;
  const { getPlatformProxy } = await import("wrangler");
  const proxy = await getPlatformProxy<{ DB: D1Database }>();
  const env: unknown = proxy.env;
  return isRecord(env) ? env : null;
}

let cachedLocalEnv: Record<string, unknown> | null | undefined;

async function platformEnv() {
  const bound = cloudflareEnvFromRequest();
  if (bound) return bound;
  if (cachedLocalEnv !== undefined) return cachedLocalEnv;
  cachedLocalEnv = await localPlatformEnv();
  return cachedLocalEnv;
}

function processEnvValue(key: string) {
  if (typeof process === "undefined") return null;
  const value = process.env[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export async function getAdminSecret(key: "ADMIN_BOOTSTRAP_EMAIL" | "ADMIN_BOOTSTRAP_PASSWORD" | "ADMIN_SESSION_SECRET") {
  const env = await platformEnv();
  if (env) {
    const fromBinding = readString(env, key);
    if (fromBinding) return fromBinding;
  }
  return processEnvValue(key);
}

export async function getD1Database() {
  const env = await platformEnv();
  if (env && isD1Database(env["DB"])) return env["DB"];
  throw new Error("The D1 database binding DB is not available.");
}

export function requestIsHttps() {
  const request: unknown = getRequest();
  if (!isRecord(request) || typeof request["url"] !== "string") return false;
  return request["url"].startsWith("https://");
}

export function requestIp() {
  const request: unknown = getRequest();
  if (!isRecord(request)) return "unknown";
  const headers = request["headers"];
  if (!(headers instanceof Headers)) return "unknown";
  return (
    headers.get("cf-connecting-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export function requestUserAgent() {
  const request: unknown = getRequest();
  if (!isRecord(request)) return null;
  const headers = request["headers"];
  if (!(headers instanceof Headers)) return null;
  return headers.get("user-agent");
}

export function isLocalDev() {
  return typeof process !== "undefined" && process.env["NODE_ENV"] !== "production";
}
