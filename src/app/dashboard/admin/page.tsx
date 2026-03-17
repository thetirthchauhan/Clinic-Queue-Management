"use client";

import { useEffect, useState } from "react";
import { getClinicInfo, getUsers } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Stethoscope, UserCheck, UserPlus } from "lucide-react";
import { LucideIcon } from "lucide-react";

interface ClinicData {
  name: string;
  code: string;
}

interface UserData {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function AdminDashboard() {
  const [clinic, setClinic] = useState<ClinicData | null>(null);
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [clinicRes, usersRes] = await Promise.all([
          getClinicInfo(),
          getUsers(),
        ]);
        setClinic(clinicRes.data);
        setUsers(usersRes.data);
      } catch (err) {
        console.error("Failed to load admin data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <p className="text-muted-foreground p-4">Loading dashboard...</p>;

  const counts = {
    doctors: users.filter((u) => u.role === "doctor").length,
    receptionists: users.filter((u) => u.role === "receptionist").length,
    patients: users.filter((u) => u.role === "patient").length,
    total: users.length,
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Admin Dashboard</h1>
        {clinic && (
          <p className="text-muted-foreground text-sm mt-0.5">
            {clinic.name}{" "}
            <Badge variant="secondary" className="ml-1">{clinic.code}</Badge>
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Total Users" value={counts.total} icon={Users} />
        <StatCard title="Doctors" value={counts.doctors} icon={Stethoscope} />
        <StatCard title="Receptionists" value={counts.receptionists} icon={UserCheck} />
        <StatCard title="Patients" value={counts.patients} icon={UserPlus} />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">All Users</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {users.length === 0 ? (
            <p className="text-sm text-muted-foreground p-4">No users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="px-4 py-2.5 font-medium">Name</th>
                    <th className="px-4 py-2.5 font-medium">Email</th>
                    <th className="px-4 py-2.5 font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-2.5">{u.name}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant="outline" className="capitalize">{u.role}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: LucideIcon;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          <Icon size={24} className="text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );
}
