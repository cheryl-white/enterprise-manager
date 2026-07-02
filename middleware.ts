import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
const protectedPaths = ["/routes/dashboard", "/routes/profile"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // 单独处理首页，直接跳转到登录页
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/routes/login", req.url));
  }
  const needsAuth = protectedPaths.some((path) => pathname.startsWith(path));
  if (!needsAuth) {
    return NextResponse.next();
  }

  const token = req.cookies.get("token")?.value;
  console.log("token");
  if (!token) {
    return NextResponse.redirect(new URL("/routes/login", req.url));
  }

  try {
    await verifyToken(token);
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/routes/login", req.url));
  }
}

// export const config = {
//   matcher: "/about/:path*", // 只匹配 /about 开头的请求
// };
