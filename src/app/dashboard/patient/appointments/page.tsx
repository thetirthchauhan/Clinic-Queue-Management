"use client";

import { useEffect, useState } from "react";
import { getMyAppointments, getAppointmentDetails } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { Eye } from "lucide-react";

interface Appointment {
  id: number;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  queueToken?: number;
}

interface Medicine {
  name: string;
  dosage: string;
  duration: string;
}

interface AppointmentDetail extends Appointment {
  prescription?: {
    medicines: Medicine[];
    notes?: string;
  };
  report?: {
    diagnosis: string;
    testRecommended?: string;
    remarks?: string;
  };
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    queued: "Queued",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
    waiting: "Waiting",
    done: "Done",
    skipped: "Skipped",
  };
  return map[status] || status;
};

const statusColor = (status: string) => {
  switch (status) {
    case "queued":
    case "waiting":
      return "secondary" as const;
    case "completed":
    case "done":
      return "default" as const;
    case "cancelled":
    case "skipped":
      return "destructive" as const;
    case "in_progress":
      return "default" as const;
    default:
      return "outline" as const;
  }
};

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppt, setSelectedAppt] = useState<AppointmentDetail | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await getMyAppointments();
        setAppointments(res.data);
      } catch {
        toast.error("Failed to load appointments");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const viewDetails = async (id: number) => {
    setDetailsLoading(true);
    setDialogOpen(true);
    try {
      const res = await getAppointmentDetails(id);
      setSelectedAppt(res.data);
    } catch {
      toast.error("Failed to load details");
      setDialogOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  if (loading) return <p className="text-muted-foreground p-4">Loading appointments...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">My Appointments</h1>

      {appointments.length === 0 ? (
        <p className="text-muted-foreground">No appointments yet.</p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Time</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium hidden sm:table-cell">Token</th>
                    <th className="px-4 py-2.5 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => (
                    <tr key={appt.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-2.5">
                        {format(new Date(appt.appointmentDate), "MMM dd, yyyy")}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{appt.timeSlot}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant={statusColor(appt.status)}>
                          {statusLabel(appt.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground hidden sm:table-cell">
                        {appt.queueToken ? `#${appt.queueToken}` : "-"}
                      </td>
                      <td className="px-4 py-2.5">
                        <Button variant="ghost" size="sm" onClick={() => viewDetails(appt.id)}>
                          <Eye size={14} className="mr-1" /> View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
          </DialogHeader>
          {detailsLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : selectedAppt ? (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-muted-foreground text-xs">Date</p>
                  <p className="font-medium">
                    {format(new Date(selectedAppt.appointmentDate), "MMM dd, yyyy")}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Time Slot</p>
                  <p className="font-medium">{selectedAppt.timeSlot}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Status</p>
                  <Badge variant={statusColor(selectedAppt.status)}>
                    {statusLabel(selectedAppt.status)}
                  </Badge>
                </div>
                {selectedAppt.queueToken && (
                  <div>
                    <p className="text-muted-foreground text-xs">Queue Token</p>
                    <p className="font-medium">#{selectedAppt.queueToken}</p>
                  </div>
                )}
              </div>

              {selectedAppt.prescription && (
                <div>
                  <h3 className="font-semibold mb-2">Prescription</h3>
                  <div className="bg-muted p-3 rounded-md space-y-1.5">
                    {selectedAppt.prescription.medicines?.map((med, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{med.name}</span>
                        <span className="text-muted-foreground">
                          {med.dosage} - {med.duration}
                        </span>
                      </div>
                    ))}
                    {selectedAppt.prescription.notes && (
                      <p className="text-muted-foreground mt-1.5 pt-1.5 border-t">
                        Notes: {selectedAppt.prescription.notes}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selectedAppt.report && (
                <div>
                  <h3 className="font-semibold mb-2">Report</h3>
                  <div className="bg-muted p-3 rounded-md space-y-1">
                    <p>
                      <span className="text-muted-foreground">Diagnosis:</span>{" "}
                      {selectedAppt.report.diagnosis}
                    </p>
                    {selectedAppt.report.testRecommended && (
                      <p>
                        <span className="text-muted-foreground">Tests:</span>{" "}
                        {selectedAppt.report.testRecommended}
                      </p>
                    )}
                    {selectedAppt.report.remarks && (
                      <p>
                        <span className="text-muted-foreground">Remarks:</span>{" "}
                        {selectedAppt.report.remarks}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {!selectedAppt.prescription && !selectedAppt.report && (
                <p className="text-muted-foreground">No prescription or report added yet.</p>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
