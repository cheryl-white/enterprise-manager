import { Loading } from "@/Componments";
import React, { Suspense } from "react";

export default async function layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-full w-full">
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </div>
  );
}
