"use client";
import { getApiErrorMessage } from "@/utils/customMessage";
import FormWrapper from "@/components/Form/FormWrapper";
import UOtpInput from "@/components/Form/UOtpInput";
import { otpSchema } from "@/schema/authSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "antd";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useResendOtpMutation,
  useVerifyEmailMutation,
} from "@/redux/api/authApi";
import toast from "react-hot-toast";

export default function VerifyOtpForm() {
  const router = useRouter();
  const [verifyOtp, { isLoading }] = useVerifyEmailMutation();
  const [resendOtp, { isLoading: resending }] = useResendOtpMutation();

  // OTP token lives 5 minutes - request a fresh one
  const handleResend = async () => {
    const email = localStorage.getItem("forgetPasswordEmail");
    if (!email) {
      toast.error("Session expired. Please start again.");
      router.push("/forgot-password");
      return;
    }
    try {
      const res = await resendOtp(email).unwrap();
      if (res?.data?.token) {
        localStorage.setItem("forgetPasswordToken", res.data.token);
      }
      toast.success(res?.message || "A new code has been sent");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to resend code"));
    }
  };

  const onSubmit = async (data) => {
    try {
      const res = await verifyOtp(data).unwrap();
      if (res?.success == true) {
        toast.success(res?.message || "OTP verified successfully");
        router.push("/set-new-password");
      } else {
        throw new Error(res?.message || "Verification failed");
      }
    } catch (error) {
      if (getApiErrorMessage(error, "")) {
        toast.error(getApiErrorMessage(error, "Request failed"));
      } else {
        toast.error("Something went wrong");
      }
    }
  };

  return (
    <div className="w-full rounded-md border bg-[#9CA2AE]/30 px-6 py-8">
      <Link
        href="/login"
        className="flex-center-start mb-4 gap-x-2 font-medium text-white hover:text-primary-blue/85"
      >
        <ArrowLeft size={18} /> Back to login
      </Link>

      <section className="mb-8 flex flex-col items-center justify-center space-y-2">
        <h4 className="text-3xl font-semibold text-white">Verify OTP</h4>
        <p className="text-center text-white/90">
          Enter the otp that we&apos;ve sent to your email
        </p>
      </section>

      <FormWrapper onSubmit={onSubmit} resolver={zodResolver(otpSchema)}>
        <UOtpInput name="otp" />

        <Button
          loading={isLoading}
          type="primary"
          size="large"
          className="!h-10 w-full !font-semibold"
          style={{
            background: "linear-gradient(180deg, #D83578 0%, #962E84 100%)",
          }}
          htmlType="submit"
        >
          Submit
        </Button>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="mt-3 block w-full text-center font-medium text-white hover:text-primary-blue/85"
        >
          {resending ? "Sending..." : "Resend code"}
        </button>
      </FormWrapper>
    </div>
  );
}
