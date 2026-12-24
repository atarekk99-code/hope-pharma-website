import { SignJWT, jwtVerify } from "jose";

// Password-reset tokens are short-lived, single-use JWTs. There is no database
// table to maintain: a token is bound to the user's *current* password hash, so
// it stops working the instant the password changes (i.e. it cannot be reused).

const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET || "dev-insecure-secret-change-me"
);

const RESET_TTL = 60 * 60; // 1 hour

/** Fingerprint of a password hash — enough to bind a token, never reversible. */
export function passwordFingerprint(passwordHash: string): string {
  return passwordHash.slice(-16);
}

export async function signResetToken(
  userId: string,
  passwordHash: string
): Promise<string> {
  return await new SignJWT({
    purpose: "pwreset",
    fp: passwordFingerprint(passwordHash),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${RESET_TTL}s`)
    .sign(secret);
}

export async function verifyResetToken(
  token: string | undefined
): Promise<{ sub: string; fp: string } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    if (
      payload.purpose !== "pwreset" ||
      !payload.sub ||
      typeof payload.fp !== "string"
    ) {
      return null;
    }
    return { sub: String(payload.sub), fp: payload.fp };
  } catch {
    return null;
  }
}
