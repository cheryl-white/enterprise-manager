import { sql } from "./db";

// 生成6位随机验证码
export function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 存入数据库
export async function saveVerificationCode(email: string, code: string) {
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15分钟后过期
  await sql`
    INSERT INTO verification_codes (email, code, expires_at)
    VALUES (${email}, ${code}, ${expiresAt})
    ON CONFLICT (email) DO UPDATE
    SET code = ${code}, expires_at = ${expiresAt}
  `;
}

// 验证用户输入的验证码
export async function verifyCode(email: string, code: string) {
  const [record] = await sql`
    SELECT * FROM verification_codes
    WHERE email = ${email}
    AND code = ${code}
    AND expires_at > NOW()
  `;
  if (!record) return false;

  // 验证成功后删除
  await sql`DELETE FROM verification_codes WHERE email = ${email}`;
  return true;
}
