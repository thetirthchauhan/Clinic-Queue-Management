"use client";

import { useEffect, useState } from "react";
import { getMyPrescriptions } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface Medicine {
  name: string;
  dosage: string;
  duration: string;
}

interface Prescription {
  id: number;
  appointmentId: number;
  medicines: Medicine[];
  notes?: string;
  createdAt?: string;
}

export default function MyPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await getMyPrescriptions();
        setPrescriptions(res.data);
      } catch {
        toast.error("Failed to load prescriptions");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-muted-foreground p-4">Loading prescriptions...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">My Prescriptions</h1>

      {prescriptions.length === 0 ? (
        <p className="text-muted-foreground">No prescriptions found.</p>
      ) : (
        <div className="grid gap-3">
          {prescriptions.map((p) => (
            <Card key={p.id}>
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  <span>Appointment #{p.appointmentId}</span>
                  {p.createdAt && (
                    <span className="text-xs font-normal text-muted-foreground">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 pt-0">
                <div className="space-y-1.5">
                  {p.medicines?.map((med, i) => (
                    <div
                      key={i}
                      className="flex justify-between text-sm border-b pb-1 last:border-0"
                    >
                      <span className="font-medium">{med.name}</span>
                      <span className="text-muted-foreground">
                        {med.dosage} — {med.duration}
                      </span>
                    </div>
                  ))}
                  {p.notes && (
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Notes: {p.notes}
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
