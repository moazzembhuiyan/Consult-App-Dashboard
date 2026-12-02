"use client";

import HeaderContainer from "@/components/shared/HeaderContainer/HeaderContainer";
import SidebarContainer from "@/components/shared/SidebarContainer/SidebarContainer";
import { selectToken } from "@/redux/features/authSlice";
import { isAdminToken } from "@/utils/token";
import { useMediaQuery } from "@react-hook/media-query";
import { Layout } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
const { Content } = Layout;

export default function AdminLayout({ children }) {
  const router = useRouter();
  const token = useSelector(selectToken);
  const isAdmin = isAdminToken(token);

  const isMobile = useMediaQuery("only screen and (max-width: 1024px)");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Role guard: only a logged-in admin may see anything under /admin
  useEffect(() => {
    if (!isAdmin) router.replace("/login");
  }, [isAdmin, router]);

  // Collapse the sidebar automatically on small screens
  useEffect(() => {
    setSidebarCollapsed(isMobile);
  }, [isMobile]);

  if (!isAdmin) return null;

  return (
    <Layout style={{ height: "100vh", overflow: "hidden" }}>
      <SidebarContainer
        collapsed={sidebarCollapsed}
        isMobile={isMobile}
        onNavigate={() => isMobile && setSidebarCollapsed(true)}
      />

      {/* Backdrop for the mobile drawer */}
      {isMobile && !sidebarCollapsed && (
        <div
          className="fixed inset-0 z-[999] bg-black/50"
          onClick={() => setSidebarCollapsed(true)}
          aria-hidden="true"
        />
      )}

      <Layout style={{ minWidth: 0 }}>
        <HeaderContainer
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          isMobile={isMobile}
        />

        <Content
          style={{
            flex: 1,
            overflow: "auto",
            backgroundColor: "#FBFEFF",
            paddingInline: isMobile ? 16 : 40,
            paddingTop: isMobile ? 16 : 30,
            paddingBottom: 32,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
