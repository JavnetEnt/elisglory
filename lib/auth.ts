import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export interface SessionUser {
  id: string;
  name: string;
  role: "STUDENT" | "TEACHER" | "ADMIN";
}

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.SESSION_SECRET ||
    "elis-glory-kiddies-school-secret-key-2026"
);

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({
    id: user.id,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET_KEY);
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    if (
      typeof payload.id === "string" &&
      typeof payload.name === "string" &&
      (payload.role === "STUDENT" ||
        payload.role === "TEACHER" ||
        payload.role === "ADMIN")
    ) {
      return {
        id: payload.id,
        name: payload.name,
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("egks_session")?.value;
  if (!token) return null;
  return verifySession(token);
}