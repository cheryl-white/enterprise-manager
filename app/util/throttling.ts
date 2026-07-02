// 节流函数 隔一段时间才执行一次
//

import { Timestamp } from "next/dist/server/lib/cache-handlers/types";

export function throttling(func: (...args: unknown[]) => void, delay: number) {
  let lastTime: number = 0;

  if (!(typeof func === "function")) {
    console.error("参数错误，参数必须是函数");
  }
  return (...args) => {
    if (Date.now() - lastTime > delay) {
      lastTime = Date.now();
      return func(...args);
    }
  };
}
