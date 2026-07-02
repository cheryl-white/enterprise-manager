"use client";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { Button, Input, Form, message } from "antd";
import type { FormProps } from "antd";

import { debounce } from "@/util";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/Componments/providers";

export default function LoginPage() {
  //常量声明
  const REST_SECONDS = 10;
  const { userInfo, setUserInfo } = useUserStore((state) => state);

  const router = useRouter();

  const [username, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [checkCode, setcheckCode] = useState("");
  const [password, setPassword] = useState("");
  const restSeconds = useRef(
    typeof window === "undefined"
      ? -1
      : Number(localStorage.getItem("restSeconds")) || -1,
  );
  const timer2Ref = useRef<NodeJS.Timeout | null>(null);

  // ✅ restSeconds 变化时自动同步到 localStorage
  const startCount = () => {
    if (restSeconds.current <= 0) {
      restSeconds.current = REST_SECONDS;
    }
    localStorage.setItem("restSeconds", JSON.stringify(restSeconds.current));

    timer2Ref.current = setInterval(() => {
      if (restSeconds.current <= 0) {
        clearInterval(timer2Ref.current);
        timer2Ref.current = null;
      }
      setPageRestSeconds(restSeconds.current);
      restSeconds.current = restSeconds.current - 1;
      localStorage.setItem("restSeconds", JSON.stringify(restSeconds.current));
    }, 1000);
  };
  const timer1Ref = useRef<NodeJS.Timeout | null>(null);
  const [pageRestSeconds, setPageRestSeconds] = useState(0);

  useEffect(() => {
    timer1Ref.current = setInterval(() => {
      if (restSeconds.current <= 0) {
        clearInterval(timer1Ref.current);
        restSeconds.current = -1;
        setPageRestSeconds(-1);
        timer1Ref.current = null;
      }
      restSeconds.current = restSeconds.current - 1;
      setPageRestSeconds(restSeconds.current);

      localStorage.setItem("restSeconds", JSON.stringify(restSeconds.current));
    }, 1000);
  }, []);
  useEffect(() => {
    return () => {
      clearInterval(timer1Ref.current);
      clearInterval(timer2Ref.current);
    };
  }, [restSeconds]);
  const handleName = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserName(e.target.value);
  };

  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();

  //邮箱电话检验正则
  const emailOrPhoneRegex =
    /^(1[3-9]\d{9}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/;
  // 短信验证码校验（6位数字）
  const checkCodeRegex = /^\d{6}$/;

  // 密码校验（8-16位，包含字母和数字）
  const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{8,16}$/;
  type FieldType = {
    username?: string;
    password?: string;
    email: string;
    checkCode: string;
  };

  const handlePassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };
  const handleCheckCode = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setcheckCode(e.target.value);
  };

  const handleEmail = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDisabled(!emailOrPhoneRegex.test(email));
    setEmail(e.target.value);
  };
  const [disabled, setDisabled] = useState(true);
  // 获取验证码
  const getCheckCode = async () => {
    startCount();
    // 第一步：发送验证码
    const res = await fetch("/api/auth/send-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (!data.success) {
      messageApi.error(data.error);
    } else messageApi.success("短信发送成功，请注意查收");
  };
  //提交数据检验
  const handleSummit = async () => {
    let isError = false;
    //数据校验
    try {
      await form.validateFields(["username", "password", "email", "checkCode"]);
    } catch (e) {
      isError = true;
    }
    if (isError) return;
    // 请求接口
    const res = await fetch("/api/auth/register", {
      method: "post",
      body: JSON.stringify({
        email: email,
        password: password,
        name: username,
        code: checkCode,
      }),
      headers: { "Content-Type": "application/json" },
    });

    const result = await res.json();
    if (result.success) {
      router.push("/routes/register/success"); // 跳转
      messageApi.error(result.error);
      const { id, email, username } = result;
      setUserInfo({
        emailStore: email,
        usernameStore: username,
        idStore: id,
      });
      return;
    }
    if (result?.error) messageApi.error(result.error);
  };
  const debounceGetCheckCode = useMemo(
    // eslint-disable-next-line react-hooks/refs
    () => debounce(getCheckCode, 1000),
    [email],
  );

  return (
    <div className="h-full w-full p-4  flex items-center justify-center">
      {contextHolder}

      <div className="bg-yellow-200/20 w-3/5 pt-4 rounded-mdalign-center   flex justify-center items-center">
        <div className="flex flex-col  w-full flex-shrink-0  gap-1 items-center">
          <Form
            className={`flex flex-col gap-1`}
            validateTrigger="onBlur"
            form={form}
          >
            <Form.Item<FieldType>
              label="昵称"
              name="username"
              rules={[{ required: true, message: "昵称不能为空~" }]}
            >
              <Input placeholder="请输入昵称" onChange={handleName} />
            </Form.Item>
            <Form.Item<FieldType>
              label="邮箱/手机号"
              name="email"
              rules={[
                { required: true, message: "邮箱/手机号不能为空~" },
                { pattern: emailOrPhoneRegex, message: "邮箱/电话号格式错误" },
              ]}
            >
              <div className="flex flex-row gap-1 min-w-sm">
                <Input
                  placeholder="请输入邮箱/手机号"
                  onChange={handleEmail}
                  pattern="email"
                />
                <Button
                  type="default"
                  onClick={debounceGetCheckCode}
                  disabled={disabled || pageRestSeconds > 0}
                >
                  {pageRestSeconds <= 0
                    ? "点击获取短信"
                    : `${pageRestSeconds}s`}
                </Button>
              </div>
            </Form.Item>
            <Form.Item<FieldType>
              label="验证码"
              name="checkCode"
              rules={[
                { required: true, message: "请输入验证码!" },
                { pattern: checkCodeRegex, message: "验证码格式错误" },
              ]}
            >
              <Input
                placeholder="请输入验证码"
                onChange={handleCheckCode}
                disabled={disabled}
              ></Input>
            </Form.Item>
            <Form.Item<FieldType>
              label="密码"
              name="password"
              rules={[
                { required: true, message: "请输入密码!" },
                {
                  pattern: passwordRegex,
                  message: "密码长度8-16位，必须同时包含字母和数字",
                },
              ]}
            >
              <Input
                placeholder="请输入密码"
                type="password"
                onChange={handlePassword}
                disabled={disabled}
              />
            </Form.Item>
          </Form>
          <div className="w-3/5 flex flex-row items-center justify-center p-4">
            <Button type="primary" onClick={() => handleSummit()}>
              提交
            </Button>
          </div>
        </div>
        <Button
          onClick={() => {
            router.push("/routes/register/success");
            setUserInfo({
              emailStore: "email",
              usernameStore: "username",
              idStore: "id",
            });
          }}
        >
          test
        </Button>
      </div>
    </div>
  );
}
