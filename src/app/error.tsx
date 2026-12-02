"use client";

import { Button, Result } from "antd";
import { useEffect } from "react";

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // surface to the browser console / error tracker without exposing it in the UI
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <Result
        status="error"
        title="Something went wrong"
        subTitle="An unexpected error occurred. You can try again or go back to the dashboard."
        extra={[
          <Button type="primary" key="retry" onClick={() => reset()}>
            Try again
          </Button>,
          <Button key="home" href="/admin/dashboard">
            Go to dashboard
          </Button>,
        ]}
      />
    </div>
  );
}
