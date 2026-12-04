import jwt from "jsonwebtoken";

/**
 * Verifies a Firebase Auth ID token without the Admin SDK, following
 * https://firebase.google.com/docs/auth/admin/verify-id-tokens#verify_id_tokens_using_a_third-party_jwt_library
 * Only FIREBASE_PROJECT_ID is needed; Google's public certificates are
 * fetched and cached for as long as their Cache-Control allows.
 */
const CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let certCache = { certs: null, expiresAt: 0 };

async function getCerts() {
  if (certCache.certs && Date.now() < certCache.expiresAt) return certCache.certs;
  const res = await fetch(CERTS_URL);
  if (!res.ok) throw new Error("Could not load Firebase certificates");
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") || "")?.[1] || 3600);
  certCache = { certs: await res.json(), expiresAt: Date.now() + maxAge * 1000 };
  return certCache.certs;
}

/** Resolves to the decoded token ({ email, uid, ... }) or rejects. */
export async function verifyFirebaseIdToken(idToken) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("FIREBASE_PROJECT_ID is not set");

  const header = jwt.decode(idToken, { complete: true })?.header;
  const cert = header?.kid && (await getCerts())[header.kid];
  if (!cert) throw new Error("Invalid ID token");

  const decoded = jwt.verify(idToken, cert, {
    algorithms: ["RS256"],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  });
  if (!decoded.sub) throw new Error("Invalid ID token");
  return { ...decoded, uid: decoded.sub };
}
