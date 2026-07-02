import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import { signToken } from "@/lib/jwt";

export async function POST(req: Request) {
  const { email, password, name } = await req.json();

  // 检查邮箱是否已存在
  const [existing] = await sql`SELECT id FROM users WHERE email = ${email}`;
  if (existing) {
    return NextResponse.json({ error: "邮箱已被注册" }, { status: 400 });
  }

  // 加密密码
  const hashedPassword = await bcrypt.hash(password, 10);

  // 创建用户
  const [user] = await sql`
    INSERT INTO users (name, email, password)
    VALUES (${name}, ${email}, ${hashedPassword})
    RETURNING id, email, name
  `;

  // 生成 token 并写入 cookie
  const token = await signToken({
    id: user.id,
    email: user.email,
    username: name,
  });
  const res = NextResponse.json({ success: true, user });
  res.cookies.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7天
  });

  return res;
}
