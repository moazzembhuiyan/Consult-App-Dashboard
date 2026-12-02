"use client";
import { getApiErrorMessage } from "@/utils/customMessage";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/schema/authSchema";
import FormWrapper from "@/components/Form/FormWrapper";
import UInput from "@/components/Form/UInput";
import { Button } from "antd";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useSignInMutation } from "@/redux/api/authApi";
import { jwtDecode } from "jwt-decode";
import toast from "react-hot-toast";
import { setUser } from "@/redux/features/authSlice";
import { getDevicePayload } from "@/config/fcm";

export default function LoginForm() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [signin, { isLoading }] = useSignInMutation();

  const onLoginSubmit = async (data) => {
    try {
      // drop leftovers from an unfinished forgot-password flow, otherwise
      // baseApi would send that old token as the Authorization header
      localStorage.removeItem("forgetPasswordToken");
      localStorage.removeItem("forgetPasswordEmail");
      const payload = {
        ...data,
        ...getDevicePayload(), // fcmToken (dummy for now)
      };
      const res = await signin(payload).unwrap();

      if (res?.data?.accessToken) {
        const decodedToken = jwtDecode<{ role?: string }>(res.data.accessToken);
        const userRole = decodedToken?.role;
        if (userRole !== "admin") {
          toast.error("You are not authorized to access this site");
          return;
        }
        toast.success("Login successful");
        dispatch(
          setUser({
            token: res.data.accessToken,
          }),
        );
        router.push("/admin/dashboard");
      } else {
        toast.error(res?.message || "Login failed: No access token received");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to login"));
    }
  };

  return (
    <div className="w-full rounded-md border bg-[#222222]/70 px-6 py-28 shadow-none shadow-primary-blue/10">
      <section className="mb-8 flex flex-col items-center justify-center space-y-2">
        {/* <Image src={logo} alt="logo" width={100} height={100} /> */}
        <h4 className="text-3xl font-semibold text-white">
          Welcome to Consultancy!
        </h4>
        <p className="text-center text-white/90">Sign in to your account</p>
      </section>

      <FormWrapper onSubmit={onLoginSubmit} resolver={zodResolver(loginSchema)}>
        <UInput
          name="email"
          type="email"
          label="Email"
          placeholder="Enter your email"
          size="large"
          className="!h-10"
          labelStyles={{ fontWeight: "500", color: "white" }}
        />

        <UInput
          name="password"
          label="Password"
          type="password"
          placeholder="*************"
          size="large"
          className="!mb-0 !h-10"
          labelStyles={{ fontWeight: "500", color: "white" }}
        />

        <Button
          htmlType="submit"
          type="primary"
          size="large"
          loading={isLoading}
          className="!h-10 w-full !font-semibold"
          style={{
            background: "linear-gradient(180deg, #D83578 0%, #962E84 100%)",
          }}
        >
          Log In
        </Button>

        <Link
          href="/forgot-password"
          className="mt-2 block text-center font-medium text-white hover:text-primary-blue/85"
        >
          I forgot my password
        </Link>
      </FormWrapper>
    </div>
  );
}
