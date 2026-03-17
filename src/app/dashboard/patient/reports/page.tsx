"use client";

import { useEffect, useState } from "react";
import { getMyReports } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface Report {
  id: number;
  appointmentId: number;
  diagnosis: string;
  testRecommended?: string;
  remarks?: string;
  createdAt?: string;
}

export default function MyReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await getMyReports();
        setReports(res.data);
      } catch {
        toast.error("Failed to load reports");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-muted-foreground p-4">Loading reports...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">My Reports</h1>

      {reports.length === 0 ? (
        <p className="text-muted-foreground">No reports found.</p>
      ) : (
        <div className="grid gap-3">
          {reports.map((r) => (
            <Card key={r.id}>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  <span>Appointment #{r.appointmentId}</span>
                  {r.createdAt && (
                    <span className="text-xs font-normal text-muted-foreground">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-0">
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="text-muted-foreground">Diagnosis:</span>{" "}
                    <span className="font-medium">{r.diagnosis}</span>
                  </p>
                  {r.testRecommended && (
                    <p>
                      <span className="text-muted-foreground">Tests:</span>{" "}
                      {r.testRecommended}
                    </p>
                  )}
                  {r.remarks && (
                    <p>
                      <span className="text-muted-foreground">Remarks:</span>{" "}
                      {r.remarks}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
