"use client";

import { useEffect } from "react";
import { PlainPage } from "@/features/site/plain-page";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PlainPage code="500" message="Something went wrong / エラーが起きました">
      <button type="button" onClick={reset}>
        Retry / 再読み込み
      </button>
    </PlainPage>
  );
}
