"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const roleRoutes: Record<string, string> = {
  admin: "/dashboard/admin",
  patient: "/dashboard/patient",
  receptionist: "/dashboard/receptionist",
  doctor: "/dashboard/doctor",
};

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push("/login");
    } else {
      router.push(roleRoutes[user.role] || "/login");
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-muted-foreground">Loading...</p>
    </div>
  );
}
