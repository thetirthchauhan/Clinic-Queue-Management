"use client";

import { useState, useEffect } from "react";
import { getDailyQueue, updateQueueStatus } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";

interface QueueEntry {
  id: number;
  tokenNumber: number;
  status: string;
  appointmentId: number;
  appointment?: {
    timeSlot?: string;
    patient?: {
      name?: string;
      phone?: string;
    };
  };
}

export default function ReceptionistQueue() {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQueue = async (d?: string) => {
    setLoading(true);
    try {
      const res = await getDailyQueue(d || date);
      setQueue(res.data);
    } catch {
      toast.error("Failed to fetch queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue(date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDate(e.target.value);
    fetchQueue(e.target.value);
  };

  const handleStatusUpdate = async (id: number, newStatus: string) => {
    try {
      await updateQueueStatus(id, newStatus);
      toast.success(`Status updated to ${newStatus.replace("-", " ")}`);
      fetchQueue(date);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || "Failed to update status");
    }
  };

  const statusVariant = (status: string) => {
    const map: Record<string, "secondary" | "default" | "outline" | "destructive"> = {
      waiting: "secondary",
      in_progress: "default",
      done: "outline",
      skipped: "destructive",
    };
    return map[status] || "outline";
  };

  const statusLabel = (status: string) => {
    const map: Record<string, string> = {
      waiting: "Waiting",
      in_progress: "In Progress",
      done: "Done",
      skipped: "Skipped",
    };
    return map[status] || status;
  };

  const counts = {
    waiting: queue.filter((e) => e.status === "waiting").length,
    inProgress: queue.filter((e) => e.status === "in_progress").length,
    done: queue.filter((e) => e.status === "done").length,
    skipped: queue.filter((e) => e.status === "skipped").length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-bold">Daily Queue</h1>
        <div className="flex items-center gap-2">
          <Label className="text-sm whitespace-nowrap">Date:</Label>
          <Input
            type="date"
            value={date}
            onChange={handleDateChange}
            className="w-auto"
          />
          <Button variant="outline" size="sm" onClick={() => fetchQueue(date)}>
            <RefreshCw size={14} className="mr-1" /> Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">Waiting</p>
            <p className="text-2xl font-bold mt-1">{counts.waiting}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">In Progress</p>
            <p className="text-2xl font-bold mt-1">{counts.inProgress}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">Done</p>
            <p className="text-2xl font-bold mt-1">{counts.done}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">Skipped</p>
            <p className="text-2xl font-bold mt-1">{counts.skipped}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Queue ({queue.length} {queue.length === 1 ? "patient" : "patients"})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-muted-foreground p-4">Loading queue...</p>
          ) : queue.length === 0 ? (
            <p className="text-muted-foreground p-4">No entries in queue for this date.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-4 py-2.5 font-medium">Token</th>
                    <th className="text-left px-4 py-2.5 font-medium">Patient</th>
                    <th className="text-left px-4 py-2.5 font-medium hidden sm:table-cell">Phone</th>
                    <th className="text-left px-4 py-2.5 font-medium hidden md:table-cell">Time Slot</th>
                    <th className="text-left px-4 py-2.5 font-medium">Status</th>
                    <th className="text-left px-4 py-2.5 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((entry) => (
                    <tr key={entry.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                          {entry.tokenNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {entry.appointment?.patient?.name || "Patient"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                        {entry.appointment?.patient?.phone || "-"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                        {entry.appointment?.timeSlot || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant(entry.status)}>
                          {statusLabel(entry.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {entry.status === "waiting" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleStatusUpdate(entry.id, "in-progress")}
                              >
                                In Progress
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleStatusUpdate(entry.id, "skipped")}
                              >
                                Skip
                              </Button>
                            </>
                          )}
                          {entry.status === "in_progress" && (
                            <Button
                              size="sm"
                              onClick={() => handleStatusUpdate(entry.id, "done")}
                            >
                              Done
                            </Button>
                          )}
                          {(entry.status === "done" || entry.status === "skipped") && (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </div>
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
