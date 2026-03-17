"use client";

import { useEffect, useState } from "react";
import { getMyAppointments } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarPlus, ClipboardList, FileText, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface Appointment {
  id: number;
  status: string;
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await getMyAppointments();
        setAppointments(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const upcoming = appointments.filter((a) => a.status === "queued").length;
  const completed = appointments.filter((a) => a.status === "completed").length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Welcome, {user?.name}</h1>
        <p className="text-muted-foreground text-sm">Patient Dashboard</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="text-2xl font-bold mt-1">{loading ? "..." : appointments.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Upcoming</p>
            <p className="text-2xl font-bold mt-1">{loading ? "..." : upcoming}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="text-2xl font-bold mt-1">{loading ? "..." : completed}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link href="/dashboard/patient/book">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="p-4 flex items-center gap-3">
              <CalendarPlus size={20} className="text-muted-foreground shrink-0" />
              <div>
                <p className="font-medium text-sm">Book Appointment</p>
                <p className="text-xs text-muted-foreground">Schedule a visit</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/patient/appointments">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="p-4 flex items-center gap-3">
              <ClipboardList size={20} className="text-muted-foreground shrink-0" />
              <div>
                <p className="font-medium text-sm">Appointments</p>
                <p className="text-xs text-muted-foreground">View all</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/patient/prescriptions">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="p-4 flex items-center gap-3">
              <FileText size={20} className="text-muted-foreground shrink-0" />
              <div>
                <p className="font-medium text-sm">Prescriptions</p>
                <p className="text-xs text-muted-foreground">View history</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/patient/reports">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="p-4 flex items-center gap-3">
              <Stethoscope size={20} className="text-muted-foreground shrink-0" />
              <div>
                <p className="font-medium text-sm">Reports</p>
                <p className="text-xs text-muted-foreground">View reports</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
