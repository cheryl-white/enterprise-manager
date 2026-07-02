import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendVerificationCode(email: string, code: string) {
  await resend.emails.send({
    from: "onboarding@resend.dev", // 免费账号只能用这个发件地址
    to: email,
    subject: "您的验证码",
    html: `
      <div>
        <h2>您的验证码</h2>
        <p>验证码为：<strong>${code}</strong></p>
        <p>15分钟内有效，请勿泄露给他人。</p>
      </div>
    `,
  });
}
