import React, { Suspense } from "react";
import { Loading } from "@/Componments";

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
