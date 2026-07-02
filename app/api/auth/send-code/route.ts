import { NextResponse } from "next/server";
import { generateCode, saveVerificationCode } from "@/lib/verification";
import { sendVerificationCode } from "@/lib/email";
export async function POST(req: Request) {
  const { email } = await req.json();
  if (!email)
    return NextResponse.json({ error: "请输入邮箱" }, { status: 400 });

  const code = generateCode();
  await saveVerificationCode(email, code);

  try {
    await sendVerificationCode(email, code);
  } catch (error) {
    console.error("发送邮件失败", error);
    return NextResponse.json(
      { error: "验证码发送失败，请稍后重试" },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
