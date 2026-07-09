"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { Loading } from "../Componments";
import { Suspense, useState } from "react";
import { Image, ConfigProvider } from "antd";
import type { ColorPickerProps, GetProp } from "antd";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  type Color = Extract<
    GetProp<ColorPickerProps, "value">,
    { cleared: undefined }
  >;

  type ThemeData = {
    borderRadius: number;
    colorPrimary: string;
    Button?: {
      colorPrimary: string;
      algorithm?: boolean;
    };
  };

  const defaultData: ThemeData = {
    borderRadius: 6,
    colorPrimary: "#00B96B",
    Button: {
      colorPrimary: "#00B96B",
    },
  };

  type Theme = "dark" | "light";
  const [theme, setTheme] = useState<Theme>("light");
  const router = useRouter();
  const [data, setData] = React.useState<ThemeData>(defaultData);
  const pathname = usePathname();
  const handleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };
  const logout = () => {
    router.push("/routes/login");
  };
  return (
    <div className="h-full  flex flex-col">
      <Suspense fallback={<Loading />}>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: data.colorPrimary,
              borderRadius: data.borderRadius,
            },
            components: {
              Button: {
                colorPrimary: data.Button?.colorPrimary,
                algorithm: data.Button?.algorithm,
              },
            },
          }}
        >
          <div className="w-100vw h-12 flex items-center px-2 shadow-md justify-between">
            <div className="flex flex-row items-center">
              <Image
                src="/favicon.ico"
                alt="企业管理系统图标"
                width={32}
                height={32}
                preview={false}
              />
              <div className="pl-2 font-bold  ">
                <span className="text-yellow-200">E</span>NTERPRISE MANAGER
              </div>
            </div>
            <div className="flex flex-row gap-1 items-center">
              <button
                className="flex items-center p-2  hover:bg-gray-200 rounded-sm"
                onClick={() => {
                  handleTheme();
                }}
              >
                {theme === "light" ? (
                  <Image
                    src="/theme/light.svg"
                    alt="企业管理系统图标"
                    width={28}
                    height={28}
                    preview={false}
                  />
                ) : (
                  <Image
                    src="/theme/dark.svg"
                    alt="企业管理系统图标"
                    width={28}
                    height={28}
                    preview={false}
                  />
                )}
              </button>
              {/^\/routes\/users(\/.*)?$/.test(pathname) ? (
                <button
                  onClick={logout}
                  className="flex items-center p-2  hover:bg-gray-200 rounded-sm"
                >
                  <Image
                    src="/theme/logout.svg"
                    alt="登出"
                    width={24}
                    height={24}
                    preview={false}
                  />
                  登出
                </button>
              ) : (
                ""
              )}
            </div>
          </div>
          <AntdRegistry>{children}</AntdRegistry>
        </ConfigProvider>
      </Suspense>
    </div>
  );
}
