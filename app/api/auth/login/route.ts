import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signSession } from "@/lib/auth";

async function findUserWithRetry(
  expectedRole: "STUDENT" | "TEACHER" | "ADMIN",
  cleanId: string
) {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await prisma.user.findFirst({
        where: {
          role: expectedRole,
          OR: [
            { email: { equals: cleanId, mode: "insensitive" } },
            { admissionNo: { equals: cleanId, mode: "insensitive" } },
          ],
        },
      });
    } catch (err) {
      if (attempt === maxAttempts) {
        throw err;
      }
      // Wait for Neon compute to wake up from auto-suspend before retrying
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    const { role, identifier, password } = await req.json();
    const cleanId = String(identifier || "").trim().toLowerCase();

    if (!cleanId || !password) {
      return NextResponse.json(
        { error: "Please enter both your ID/email and password." },
        { status: 400 }
      );
    }

    const expectedRole = String(role || "").toUpperCase() as
      | "STUDENT"
      | "TEACHER"
      | "ADMIN";

    if (!["STUDENT", "TEACHER", "ADMIN"].includes(expectedRole)) {
      return NextResponse.json(
        { error: "Invalid portal role selected." },
        { status: 400 }
      );
    }

    const user = await findUserWithRetry(expectedRole, cleanId);

    if (!user) {
      return NextResponse.json(
        { error: `No ${role} account found for "${identifier}".` },
        { status: 401 }
      );
    }

    const validPassword = await bcrypt.compare(
      String(password),
      user.passwordHash
    );
    if (!validPassword) {
      return NextResponse.json(
        { error: "Incorrect password. Default password is password123." },
        { status: 401 }
      );
    }

    const token = await signSession({
      id: user.id,
      name: user.name,
      role: user.role,
    });

    const redirectTo =
      user.role === "ADMIN"
        ? "/portal/admin"
        : user.role === "TEACHER"
        ? "/portal/teacher"
        : "/portal/student";

    const response = NextResponse.json({ ok: true, redirectTo });
    response.cookies.set("egks_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      {
        error:
          "Database is waking up or unreachable. Please wait 2 seconds and click Login again.",
      },
      { status: 500 }
    );
  }
}