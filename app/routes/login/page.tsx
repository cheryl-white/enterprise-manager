"use client";
import React, { useState } from "react";
import { Button, Input, Form, message, Image } from "antd";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/Componments/providers";
import { FlowBackground } from "@/Componments/common";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const { userInfo, setUserInfo } = useUserStore((state) => state);
  const handleName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };
  const handlePassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };
  //提交数据检验
  const handleLogin = async () => {
    console.log("第一次被执行");
    let isError = false;
    //数据校验
    try {
      await form.validateFields(["email", "password"]);
    } catch (e) {
      isError = true;
    }
    if (isError) return;
    console.log("数据校验没问题");
    // 请求接口
    const res = await fetch("/api/auth/login", {
      method: "post",
      body: JSON.stringify({
        password: password,
        email: email,
      }),
      headers: { "Content-Type": "application/json" },
    });
    console.log("正确返回");
    const result = await res.json();
    console.log(result);
    if (result.success) {
      console.log("返回成功");
      const { id, email, name } = result.user;
      setUserInfo({
        emailStore: email,
        usernameStore: name,
        idStore: id,
      });
      router.push(`/routes/users/type/${id}`);
    }
    if (result?.error) messageApi.error(result.error);
  };
  return (
    <div className="h-full w-full p-4  grid grid-cols-4 grid-rows-5">
      {contextHolder}
      <FlowBackground />

      <div className="text-6xl row-start-1 col-start-1 col-span-2 row-span-2 align-center  flex justify-center items-center">
        企业管理系统
      </div>
      <div className="bg-blue-200/50 pt-4 rounded-md col-span-2 row-span-2 align-center row-start-3 col-start-3  flex justify-center items-center">
        <div className="flex flex-col  w-full flex-shrink-0  gap-1 items-center">
          <Form
            className={`flex flex-col gap-1`}
            validateTrigger="onBlur"
            form={form}
          >
            <Form.Item
              label="邮箱"
              name="email"
              rules={[{ required: true, message: "昵称不能为空~" }]}
            >
              <Input placeholder="请输入昵称" onChange={handleName}></Input>
            </Form.Item>
            <Form.Item
              label="密码"
              name="password"
              rules={[{ required: true, message: "昵称不能为空~" }]}
            >
              <Input placeholder="请输入密码" onChange={handlePassword}></Input>
            </Form.Item>
          </Form>
          <div className="w-3/5 flex flex-row justify-between p-4">
            <Button type="primary" onClick={() => handleLogin()}>
              登录
            </Button>
            <div className="flex flex-row items-center  gap-1">
              <Button
                onClick={() => {
                  router.push("/routes/register");
                }}
              >
                注册
              </Button>
            </div>
          </div>
          <div className=" w-full  p-2 text-blue-300 flex justify-end ">
            <Link
              href="/routes/login/reset-password"
              className="text-xs flex flex-row items-center gap-1 justify-end "
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-6 "
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"
                />
              </svg>

              <span>忘记密码，点击更改密码</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
