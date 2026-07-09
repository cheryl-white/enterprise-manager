"use client";
import React, { useState, useRef, useEffect } from "react";

const BUTTON_SIZE = 64; // w-16 h-16 = 64px

export default function MovableFloatButton(props: {
  children?: React.ReactNode;
}) {
  type Position = { x: number; y: number };

  const isDragging = useRef<boolean>(false);
  const dragOffset = useRef<Position>({ x: 0, y: 0 });
  const [currentPosition, setCurrentPosition] = useState<Position>({
    x: 20,
    y: 20,
  });

  // 边界限制函数
  const clampPosition = (x: number, y: number): Position => {
    const maxX = window.innerWidth - BUTTON_SIZE;
    const maxY = window.innerHeight - BUTTON_SIZE;
    return {
      x: Math.max(0, Math.min(x, maxX)),
      y: Math.max(0, Math.min(y, maxY)),
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    dragOffset.current = {
      x: e.clientX - currentPosition.x,
      y: e.clientY - currentPosition.y,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;

      const rawX = e.clientX - dragOffset.current.x;
      const rawY = e.clientY - dragOffset.current.y;
      const clamped = clampPosition(rawX, rawY);

      setCurrentPosition(clamped);
    };

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        // 松手时保存最终位置（使用当前 state 的闭包会有问题，改用 ref 或者直接从 state 读）
        // 这里用 setTimeout 确保 state 已经更新，但更稳妥的是用一个 ref 来存最新值
        // 但为了简单，我们直接在 setCurrentPosition 之后保存（见下面的 useEffect）
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []); // 空依赖，只绑定一次

  // 每次 currentPosition 变化时自动保存到 localStorage
  useEffect(() => {
    localStorage.setItem(
      "moveable-float-button-position",
      JSON.stringify(currentPosition),
    );
  }, [currentPosition]);

  // 初始化时读取 localStorage
  useEffect(() => {
    const saved = localStorage.getItem("moveable-float-button-position");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Position;
        // 确保读取到的值也在边界内（防止窗口大小变化后保存的位置超出）
        const clamped = clampPosition(parsed.x, parsed.y);
        // setCurrentPosition(clamped);
      } catch {
        // 数据损坏，忽略，使用默认值
      }
    }
  }, []);

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{
        left: `${currentPosition.x}px`,
        top: `${currentPosition.y}px`,
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
      }}
      className="fixed z-[999] bg-white shadow-md rounded-full flex items-center justify-center hover:shadow-blue-500/50 cursor-move select-none"
    >
      {props?.children ?? "aaaa"}
    </div>
  );
}
