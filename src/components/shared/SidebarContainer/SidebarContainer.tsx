"use client";

import "./Sidebar.css";
import logo from "@/assets/logos/logoforsideber.png";
import { logout } from "@/redux/features/authSlice";
import { Menu } from "antd";
import Sider from "antd/es/layout/Sider";
import {
  House,
  Users,
  CalendarCheck,
  ShieldCheck,
  Flag,
  MessageSquareWarning,
  ArrowRightLeft,
  Wallet,
  Banknote,
  Settings,
  Shapes,
  FileText,
  Lock,
  LogOut,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";

const ICON = { size: 20, strokeWidth: 2 };

// key === route segment under /admin.
// Not listed on purpose (unfinished pages using placeholder data):
// analytics-reporting, manage-subscription, about-us
const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: <House {...ICON} /> },
  { key: "account-details", label: "Accounts", icon: <Users {...ICON} /> },
  {
    key: "booking-details",
    label: "Bookings",
    icon: <CalendarCheck {...ICON} />,
  },
  {
    key: "content-moderation",
    label: "Content Moderation",
    icon: <ShieldCheck {...ICON} />,
  },
  {
    key: "repoted-content",
    label: "Reported Content",
    icon: <Flag {...ICON} />,
  },
  {
    key: "complain",
    label: "Complaints",
    icon: <MessageSquareWarning {...ICON} />,
  },
  {
    key: "payment-&-transaction",
    label: "Payments",
    icon: <ArrowRightLeft {...ICON} />,
  },
  { key: "earnings", label: "Earnings", icon: <Banknote {...ICON} /> },
  {
    key: "withdrawals-management",
    label: "Withdrawals",
    icon: <Wallet {...ICON} />,
  },
  { key: "category", label: "Categories", icon: <Shapes {...ICON} /> },
  {
    key: "general-settings",
    label: "Settings",
    icon: <Settings {...ICON} />,
  },
  {
    key: "terms-conditions",
    label: "Terms & Conditions",
    icon: <FileText {...ICON} />,
  },
  { key: "privacy-policy", label: "Privacy Policy", icon: <Lock {...ICON} /> },
];

const SidebarContainer = ({
  collapsed,
  isMobile = false,
  onNavigate,
}: {
  collapsed: boolean;
  isMobile?: boolean;
  onNavigate?: () => void;
}) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();

  const handleMenuClick = ({ key }) => {
    if (key === "logout") {
      dispatch(logout());
      router.replace("/login");
      toast.success("Logged out successfully");
      return;
    }
    onNavigate?.();
  };

  const navLinks = [
    ...NAV_ITEMS.map((item) => ({
      key: item.key,
      icon: item.icon,
      label: <Link href={`/admin/${item.key}`}>{item.label}</Link>,
    })),
    { key: "logout", icon: <LogOut {...ICON} />, label: "Logout" },
  ];

  // Active item: the route segment right after /admin/
  const segment = pathname?.split("/")[2];
  const selectedKey = NAV_ITEMS.some((i) => i.key === segment)
    ? segment
    : "dashboard";

  return (
    <Sider
      width={280}
      theme="light"
      trigger={null}
      collapsible
      collapsed={collapsed}
      collapsedWidth={isMobile ? 0 : 80}
      style={{
        paddingInline: collapsed ? (isMobile ? 0 : 8) : 12,
        paddingBlock: 24,
        backgroundColor: "#000000",
        height: "100vh",
        overflow: "auto",
        ...(isMobile
          ? { position: "fixed", left: 0, top: 0, zIndex: 1000 }
          : {}),
      }}
      className="scroll-hide"
    >
      {/* Logo */}
      <div className="mb-8 flex items-center justify-center">
        <Link href="/admin/dashboard" aria-label="Go to dashboard">
          <Image
            src={logo}
            alt="Logo"
            width={collapsed ? 40 : 160}
            height={collapsed ? 40 : 60}
            className="object-contain"
            priority
          />
        </Link>
      </div>

      {/* Menu */}
      <Menu
        onClick={handleMenuClick}
        selectedKeys={[selectedKey]}
        mode="inline"
        className="sidebar-menu space-y-1 !border-none !bg-transparent"
        items={navLinks}
      />
    </Sider>
  );
};

export default SidebarContainer;
