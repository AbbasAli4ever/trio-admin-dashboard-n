"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { AssistantPanel } from "@/components/assistant-panel";
import { useAuth } from "@/context/auth-context";
import { Loader2 } from "lucide-react";

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export function LayoutWrapper({ children }: LayoutWrapperProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();
  const isAuthRoute = useMemo(() => pathname?.startsWith("/login"), [pathname]);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated && !isAuthRoute) {
      router.replace("/login");
    } else if (isAuthenticated && isAuthRoute) {
      router.replace("/");
    }
  }, [isAuthenticated, isAuthRoute, isLoading, router]);

  if (isAuthRoute) {
    if (isLoading || isAuthenticated) {
      return (
        <div className="flex h-screen items-center justify-center bg-gray-50">
          <Loader2 className="h-8 w-8 animate-spin text-shopify-green" />
        </div>
      );
    }
    return <div className="min-h-screen bg-gray-50">{children}</div>;
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-shopify-green" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#1a1a1a]">
      <Header
        onAssistantToggle={() => setIsAssistantOpen(!isAssistantOpen)}
        isAssistantOpen={isAssistantOpen}
      />
      <div className="flex flex-1 overflow-hidden relative gap-1">
        <Sidebar />
        <main
          className={`flex-1 overflow-hidden bg-gray-50 transition-all duration-500 ease-in-out rounded-tl-lg ${
            isAssistantOpen ? "mr-1 rounded-tr-lg" : "mr-0"
          }`}
        >
          <div className="h-full overflow-y-auto main-scroll">{children}</div>
        </main>
        <div
          className={`transition-all duration-500 ease-in-out ${
            isAssistantOpen ? "w-[400px]" : "w-0"
          }`}
        >
          <AssistantPanel
            isOpen={isAssistantOpen}
            onClose={() => setIsAssistantOpen(false)}
          />
        </div>
      </div>
    </div>
  );
}
