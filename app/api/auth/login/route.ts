import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { signToken } from "@/lib/jwt";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  // 查找用户
  const [user] = await sql`SELECT * FROM users WHERE email = ${email}`;
  if (!user) {
    return NextResponse.json({ error: "账号或密码错误" }, { status: 401 });
  }

  // 验证密码
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return NextResponse.json({ error: "账号或密码错误" }, { status: 401 });
  }

  // 生成 token 并写入 cookie
  const token = await signToken({
    id: user.id,
    email: user.email,
    username: user.username,
  });
  const res = NextResponse.json({
    success: true,
    user: { id: user.id, email: user.email, name: user.username },
  });
  res.cookies.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });

  return res;
}
