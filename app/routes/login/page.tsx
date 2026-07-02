"use client";
import React, { useState } from "react";
import Login from "@/Componments/Login";
import { Button } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
export default function LoginPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const handleName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserName(e.target.value);
  };
  const handlePassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };
  //登录
  const handleLogin = async () => {
    const res = await fetch("/api/users").then((res) => res.json());
    console.log(router);
    router.push("/routes/pages");
    console.log(res);
  };
  return (
    <div className="h-full w-full p-4  grid grid-cols-4 grid-rows-5">
      <div className="text-6xl row-start-1 col-start-1 col-span-2 row-span-2 align-center  flex justify-center items-center">
        企业管理系统
      </div>
      <div className="bg-yellow-200/20 pt-4 rounded-md col-span-2 row-span-2 align-center row-start-3 col-start-3  flex justify-center items-center">
        <div className="flex flex-col  w-full flex-shrink-0  gap-1 items-center">
          <Login
            className="w-3/5"
            handleName={handleName}
            handlePassword={handlePassword}
            name={userName}
            password={password}
          ></Login>
          <div className="w-3/5 flex flex-row justify-between p-4">
            <Button type="primary" onClick={() => handleLogin()}>
              登录
            </Button>
            <Link href={"/routes/register"} prefetch={true}>
              注册
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
