"use client";

import { Button } from "antd";
import { Bell, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layout } from "antd";
import { AlignJustify } from "lucide-react";
import { useGetMyProfileQuery } from "@/redux/api/authApi";
import { useGetMyNotificationQuery } from "@/redux/api/notificationApi";
const { Header } = Layout;

export default function HeaderContainer({
  collapsed,
  setCollapsed,
  isMobile = false,
}) {
  const pathname = usePathname();
  const navbarTitle = pathname.split("/admin")[1] || "";
  const { data } = useGetMyProfileQuery();
  const user = data?.data;
  // unread badge on the bell (QA #68: report notifications for admins)
  const { data: notiRes } = useGetMyNotificationQuery(
    { page: 1, limit: 50 },
    { pollingInterval: 30000, refetchOnFocus: true },
  );
  const unreadCount = (notiRes?.data || []).filter((n) => !n?.read).length;

  return (
    <Header
      style={{
        backgroundColor: "#FFFFFF",
        height: "72px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingInline: isMobile ? 8 : 0,
        paddingRight: isMobile ? 16 : 40,
        flexShrink: 0,
      }}
    >
      {/* Collapse Icon */}
      <div className="flex min-w-0 items-center gap-x-2">
        <Button
          type="text"
          aria-label={collapsed ? "Open sidebar" : "Close sidebar"}
          icon={<AlignJustify strokeWidth={3} size={25} />}
          onClick={() => setCollapsed(!collapsed)}
        />
        <h1 className="truncate font-dmSans text-lg font-semibold capitalize sm:text-xl">
          {navbarTitle.length > 1
            ? navbarTitle.replaceAll("/", " ").replaceAll("-", " ")
            : "dashboard"}
        </h1>
      </div>

      {/* Right --- notification, user profile */}
      <div className="flex items-center gap-x-4 sm:gap-x-6">
        <Link
          href="/admin/notification"
          className="relative !leading-none"
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
        >
          {unreadCount > 0 && (
            <span className="absolute -right-2 -top-2 flex min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-4 text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}

          <Bell fill="#1C1B1F" stroke="#1C1B1F" size={22} />
        </Link>

        {/* User */}
        <Link
          href={"/admin/profile"}
          className="group flex items-center gap-x-2 text-black hover:text-primary-blue"
        >
          {user?.photoUrl ? (
            <Image
              src={user.photoUrl}
              alt="Admin avatar"
              width={44}
              height={44}
              className="aspect-square rounded-full border-2 border-primary-green object-cover p-0.5 shadow-md group-hover:border-primary-blue"
            />
          ) : (
            <span className="flex size-11 items-center justify-center rounded-full border-2 border-primary-green bg-gray-100">
              <UserRound size={22} color="#6B7280" />
            </span>
          )}
          <span className="hidden sm:inline">
            Hi {user?.firstName || "Admin"} <span className="text-2xl">🙌</span>
          </span>
        </Link>
      </div>
    </Header>
  );
}
