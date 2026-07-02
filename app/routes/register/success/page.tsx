"use client";

import { useUserStore } from "@/Componments/providers";
import { Result } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

export default function Success() {
  const { userInfo } = useUserStore((state) => state);
  const route = useRouter();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [restTimerState, setRestTimerState] = useState(3);
  const restTimerStateRef = useRef(3);
  useEffect(() => {
    timerRef.current = setInterval(() => {
      restTimerStateRef.current = restTimerStateRef.current - 1;
      setRestTimerState(restTimerStateRef.current);
      if (restTimerStateRef.current === 0) {
        route.push("/");
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);
  const title = (
    <div>
      <div className="text-md">注册成功</div>
      <Link href="/" prefetch={true} className="text-sky-400 underline text-sm">
        用户{userInfo.idStore}注册成功, 点击返回登录，{restTimerState}
        s后直接跳转
      </Link>
    </div>
  );
  return (
    <div className="p-2 flex items-center justify-center">
      <Result status="success" title={title} />
    </div>
  );
}
