import { Pool } from "@neondatabase/serverless";

export default async function Home() {
  // 先测试环境变量是否可读
  const url = process.env.POSTGRES_URL || "未定义";

  // 如果环境变量缺失，直接抛出错误
  if (!process.env.POSTGRES_URL) {
    throw new Error("POSTGRES_URL 环境变量未设置");
  }

  const pool = new Pool({ connectionString: url });

  // 执行一个最简单的查询
  const result = await pool.query("SELECT 1 as test");
  const testValue = result.rows[0].test;

  return (
    <div>
      <h1>✅ 连接成功</h1>
      <p>测试查询结果: {testValue}</p>
    </div>
  );
}
