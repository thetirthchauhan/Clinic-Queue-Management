"use client";

import { useState, useEffect } from "react";
import { getDoctorQueue, addPrescription, addReport } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { RefreshCw, Pill, FileText, Plus, Trash2 } from "lucide-react";

interface QueueItem {
  id: number;
  tokenNumber: number;
  status: string;
  patientName: string;
  patientId: number;
  appointmentId: number;
}

interface Medicine {
  name: string;
  dosage: string;
  duration: string;
}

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

export default function DoctorQueuePage() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [prescDialogOpen, setPrescDialogOpen] = useState(false);
  const [prescApptId, setPrescApptId] = useState<number | null>(null);
  const [prescPatient, setPrescPatient] = useState("");
  const [medicines, setMedicines] = useState<Medicine[]>([
    { name: "", dosage: "", duration: "" },
  ]);
  const [prescNotes, setPrescNotes] = useState("");
  const [prescSubmitting, setPrescSubmitting] = useState(false);

  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportApptId, setReportApptId] = useState<number | null>(null);
  const [reportPatient, setReportPatient] = useState("");
  const [reportForm, setReportForm] = useState({
    diagnosis: "",
    testRecommended: "",
    remarks: "",
  });
  const [reportSubmitting, setReportSubmitting] = useState(false);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await getDoctorQueue();
      setQueue(res.data);
    } catch {
      toast.error("Failed to load queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const openPrescDialog = (item: QueueItem) => {
    setPrescApptId(item.appointmentId);
    setPrescPatient(item.patientName);
    setMedicines([{ name: "", dosage: "", duration: "" }]);
    setPrescNotes("");
    setPrescDialogOpen(true);
  };

  const addMedicineRow = () => {
    setMedicines([...medicines, { name: "", dosage: "", duration: "" }]);
  };

  const removeMedicineRow = (idx: number) => {
    if (medicines.length === 1) return;
    setMedicines(medicines.filter((_, i) => i !== idx));
  };

  const updateMedicine = (idx: number, field: keyof Medicine, value: string) => {
    const updated = [...medicines];
    updated[idx][field] = value;
    setMedicines(updated);
  };

  const handleAddPrescription = async () => {
    const valid = medicines.every((m) => m.name && m.dosage && m.duration);
    if (!valid) {
      toast.error("Please fill in all medicine fields");
      return;
    }
    if (!prescApptId) return;

    setPrescSubmitting(true);
    try {
      await addPrescription(prescApptId, { medicines, notes: prescNotes || undefined });
      toast.success("Prescription added");
      setPrescDialogOpen(false);
      fetchQueue();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || "Failed to add prescription");
    } finally {
      setPrescSubmitting(false);
    }
  };

  const openReportDialog = (item: QueueItem) => {
    setReportApptId(item.appointmentId);
    setReportPatient(item.patientName);
    setReportForm({ diagnosis: "", testRecommended: "", remarks: "" });
    setReportDialogOpen(true);
  };

  const handleAddReport = async () => {
    if (!reportForm.diagnosis) {
      toast.error("Diagnosis is required");
      return;
    }
    if (!reportApptId) return;

    setReportSubmitting(true);
    try {
      await addReport(reportApptId, {
        diagnosis: reportForm.diagnosis,
        testRecommended: reportForm.testRecommended || undefined,
        remarks: reportForm.remarks || undefined,
      });
      toast.success("Report added");
      setReportDialogOpen(false);
      fetchQueue();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || "Failed to add report");
    } finally {
      setReportSubmitting(false);
    }
  };

  const counts = {
    waiting: queue.filter((e) => e.status === "waiting").length,
    inProgress: queue.filter((e) => e.status === "in_progress").length,
    done: queue.filter((e) => e.status === "done").length,
    skipped: queue.filter((e) => e.status === "skipped").length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Today&apos;s Queue</h1>
        <Button variant="outline" size="sm" onClick={fetchQueue}>
          <RefreshCw size={14} className="mr-1" /> Refresh
        </Button>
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
            Patients ({queue.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <p className="text-muted-foreground p-4">Loading queue...</p>
          ) : queue.length === 0 ? (
            <p className="text-muted-foreground p-4">No patients in today&apos;s queue.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="px-4 py-2.5 font-medium">Token</th>
                    <th className="px-4 py-2.5 font-medium">Patient</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((item) => (
                    <tr key={item.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                          {item.tokenNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{item.patientName}</p>
                        <p className="text-xs text-muted-foreground">
                          Appt #{item.appointmentId}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant(item.status)}>
                          {statusLabel(item.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openPrescDialog(item)}
                          >
                            <Pill size={14} className="mr-1" /> Rx
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openReportDialog(item)}
                          >
                            <FileText size={14} className="mr-1" /> Report
                          </Button>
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

      {/* Prescription Dialog */}
      <Dialog open={prescDialogOpen} onOpenChange={setPrescDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Prescription - {prescPatient}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="font-medium text-sm">Medicines</Label>
                <Button type="button" variant="ghost" size="sm" onClick={addMedicineRow}>
                  <Plus size={14} className="mr-1" /> Add
                </Button>
              </div>
              {medicines.map((med, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[1fr_1fr_1fr_auto] gap-1.5 items-end"
                >
                  <div>
                    {idx === 0 && <Label className="text-xs">Name</Label>}
                    <Input
                      placeholder="Paracetamol"
                      value={med.name}
                      onChange={(e) => updateMedicine(idx, "name", e.target.value)}
                    />
                  </div>
                  <div>
                    {idx === 0 && <Label className="text-xs">Dosage</Label>}
                    <Input
                      placeholder="500mg"
                      value={med.dosage}
                      onChange={(e) => updateMedicine(idx, "dosage", e.target.value)}
                    />
                  </div>
                  <div>
                    {idx === 0 && <Label className="text-xs">Duration</Label>}
                    <Input
                      placeholder="5 days"
                      value={med.duration}
                      onChange={(e) => updateMedicine(idx, "duration", e.target.value)}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeMedicineRow(idx)}
                    disabled={medicines.length === 1}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Notes (optional)</Label>
              <Textarea
                placeholder="After food, etc."
                value={prescNotes}
                onChange={(e) => setPrescNotes(e.target.value)}
                rows={2}
              />
            </div>
            <Button
              onClick={handleAddPrescription}
              className="w-full"
              disabled={prescSubmitting}
            >
              {prescSubmitting ? "Saving..." : "Save Prescription"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Report Dialog */}
      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report - {reportPatient}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-sm">Diagnosis *</Label>
              <Input
                placeholder="e.g. Viral Fever"
                value={reportForm.diagnosis}
                onChange={(e) =>
                  setReportForm({ ...reportForm, diagnosis: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Tests Recommended</Label>
              <Input
                placeholder="e.g. Blood Test"
                value={reportForm.testRecommended}
                onChange={(e) =>
                  setReportForm({ ...reportForm, testRecommended: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Remarks</Label>
              <Textarea
                placeholder="e.g. Rest for 3 days"
                value={reportForm.remarks}
                onChange={(e) =>
                  setReportForm({ ...reportForm, remarks: e.target.value })
                }
                rows={2}
              />
            </div>
            <Button
              onClick={handleAddReport}
              className="w-full"
              disabled={reportSubmitting}
            >
              {reportSubmitting ? "Saving..." : "Save Report"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
