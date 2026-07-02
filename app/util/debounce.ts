// 防抖函数 每当收到新的请求的时候 就会重置timer计时
//

export function debounce(func: (...args: unknown[]) => void, delay: number) {
  // 注意这里的timer 因为nextjs有客户端和服务器端的区别 所以这里要用nodejs 在客户端服务器端都能用
  let timer: NodeJS.Timeout | undefined = null;

  if (!(typeof func === "function")) {
    console.error("参数错误，参数必须是函数");
  }
  return (...args) => {
    //把旧的定时器清除 建立新的定时器
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    timer = setTimeout(() => {
      clearTimeout(timer);
      timer = null;
      func(...args);
    }, delay);
  };
}
