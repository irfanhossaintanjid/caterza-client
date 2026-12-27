import crypto from "node:crypto";

type JwkKey = crypto.JsonWebKey & {
  kid?: string;
  alg?: string;
  use?: string;
};

type JwksResponse = {
  keys?: JwkKey[];
};

const JWKS_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedJwks: { url: string; keys: JwkKey[]; fetchedAt: number } | null = null;

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    return JSON.parse(Buffer.from(padded, "base64").toString("utf8")) as T;
  } catch {
    return null;
  }
}

function decodeBase64UrlBuffer(segment: string) {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  return Buffer.from(padded, "base64");
}

async function fetchJwksKeys(jwksUrl: string, forceRefresh = false) {
  if (!forceRefresh && cachedJwks && cachedJwks.url === jwksUrl && Date.now() - cachedJwks.fetchedAt < JWKS_CACHE_TTL_MS) {
    return cachedJwks.keys;
  }

  const response = await fetch(jwksUrl, { cache: "no-store" });
  if (!response.ok) return [];

  const payload = (await response.json().catch(() => null)) as JwksResponse | null;
  const keys = Array.isArray(payload?.keys) ? payload.keys : [];
  cachedJwks = { url: jwksUrl, keys, fetchedAt: Date.now() };
  return keys;
}

function verifySignatureWithJwk(alg: string, signingInput: Buffer, signature: Buffer, jwk: JwkKey) {
  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });

  if (alg === "EdDSA") {
    return crypto.verify(null, signingInput, publicKey, signature);
  }
  if (alg === "ES256") {
    return crypto.verify("sha256", signingInput, { key: publicKey, dsaEncoding: "ieee-p1363" }, signature);
  }
  if (alg === "RS256") {
    return crypto.verify("sha256", signingInput, publicKey, signature);
  }

  return false;
}

export async function verifyBearerJwtWithJwks(
  token: string,
  expectedOrigin: string,
  jwksUrl = `${expectedOrigin.replace(/\/$/, "")}/api/auth/jwks`,
  jwksOverride?: JwkKey[],
) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerSegment, payloadSegment, signatureSegment] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSegment);
  const payload = decodeBase64UrlJson<{ sub?: string; exp?: number; nbf?: number; iss?: string; aud?: string | string[] }>(payloadSegment);

  if (!header?.alg || !payload?.sub || typeof payload.sub !== "string") {
    return null;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) {
    return null;
  }
  if (typeof payload.nbf === "number" && payload.nbf > nowSeconds) {
    return null;
  }

  const normalizedOrigin = expectedOrigin.replace(/\/$/, "");
  if (payload.iss && payload.iss.replace(/\/$/, "") !== normalizedOrigin) {
    return null;
  }
  if (payload.aud) {
    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!audiences.some((aud) => typeof aud === "string" && aud.replace(/\/$/, "") === normalizedOrigin)) {
      return null;
    }
  }

  let keys = jwksOverride ?? await fetchJwksKeys(jwksUrl);
  let matchingKey = header.kid ? keys.find((key) => key.kid === header.kid) : keys[0];

  if (!matchingKey && !jwksOverride) {
    keys = await fetchJwksKeys(jwksUrl, true);
    matchingKey = header.kid ? keys.find((key) => key.kid === header.kid) : keys[0];
  }

  if (!matchingKey) return null;

  const signingInput = Buffer.from(`${headerSegment}.${payloadSegment}`, "utf8");
  const signature = decodeBase64UrlBuffer(signatureSegment);

  try {
    const isValid = verifySignatureWithJwk(header.alg, signingInput, signature, matchingKey);
    return isValid ? payload : null;
  } catch {
    return null;
  }
}
