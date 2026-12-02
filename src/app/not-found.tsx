import { Button, Result } from "antd";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <Result
        status="404"
        title="Page not found"
        subTitle="The page you are looking for does not exist."
        extra={
          <Button type="primary" href="/admin/dashboard">
            Back to dashboard
          </Button>
        }
      />
    </div>
  );
}
