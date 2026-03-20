import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, ChevronUp, FileText, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIncidents, useReports, useSubmitReport } from "../hooks/useQueries";

export function Reports() {
  const { data: reports, isLoading } = useReports();
  const { data: incidents } = useIncidents();
  const { identity } = useInternetIdentity();
  const submitReport = useSubmitReport();

  const isLoggedIn = !!identity;
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    incidentId: "none",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await submitReport.mutateAsync({
        title: form.title,
        content: form.content,
        incidentId:
          form.incidentId === "none" ? null : BigInt(Number(form.incidentId)),
      });
      toast.success("Report submitted successfully");
      setShowForm(false);
      setForm({ title: "", content: "", incidentId: "none" });
    } catch {
      toast.error("Failed to submit report");
    }
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-6" data-ocid="reports.page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ color: "oklch(0.95 0.005 230)" }}
          >
            Reports
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "oklch(0.55 0.008 230)" }}
          >
            Field reports and operational assessments
          </p>
        </div>
        {isLoggedIn && (
          <Button
            onClick={() => setShowForm(!showForm)}
            className="gap-2"
            style={{
              backgroundColor: "oklch(0.58 0.20 24)",
              color: "oklch(0.97 0 0)",
              border: "none",
            }}
            data-ocid="reports.open_modal_button"
          >
            <Plus className="w-4 h-4" /> Submit Report
          </Button>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="rounded-lg border p-5 mb-5 overflow-hidden"
            style={{
              backgroundColor: "oklch(0.17 0.009 230)",
              borderColor: "oklch(0.35 0.12 24)",
            }}
            data-ocid="reports.modal"
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                className="font-bold"
                style={{ color: "oklch(0.95 0.005 230)" }}
              >
                Submit Field Report
              </h2>
              <button type="button" onClick={() => setShowForm(false)}>
                <X
                  className="w-4 h-4"
                  style={{ color: "oklch(0.55 0.008 230)" }}
                />
              </button>
            </div>
            <div className="flex flex-col gap-4">
              <div>
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Report Title
                </Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Initial Assessment — Zone 4"
                  className="mt-1"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="reports.input"
                />
              </div>
              <div>
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Linked Incident (optional)
                </Label>
                <Select
                  value={form.incidentId}
                  onValueChange={(v) => setForm({ ...form, incidentId: v })}
                >
                  <SelectTrigger
                    className="mt-1"
                    style={{
                      backgroundColor: "oklch(0.20 0.009 230)",
                      borderColor: "oklch(0.30 0.009 230)",
                      color: "oklch(0.92 0.005 230)",
                    }}
                    data-ocid="reports.select"
                  >
                    <SelectValue placeholder="Select incident" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No linked incident</SelectItem>
                    {(incidents ?? []).map((inc) => (
                      <SelectItem key={String(inc.id)} value={String(inc.id)}>
                        {inc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Report Content
                </Label>
                <Textarea
                  required
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  placeholder="Detailed field report..."
                  rows={5}
                  className="mt-1 resize-none"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="reports.textarea"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
                style={{
                  borderColor: "oklch(0.30 0.009 230)",
                  color: "oklch(0.65 0.008 230)",
                }}
                data-ocid="reports.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitReport.isPending}
                style={{
                  backgroundColor: "oklch(0.58 0.20 24)",
                  color: "oklch(0.97 0 0)",
                  border: "none",
                }}
                data-ocid="reports.submit_button"
              >
                {submitReport.isPending ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {isLoading ? (
        <div
          className="text-center py-12"
          style={{ color: "oklch(0.55 0.008 230)" }}
          data-ocid="reports.loading_state"
        >
          Loading reports...
        </div>
      ) : (reports ?? []).length === 0 ? (
        <div
          className="text-center py-12 rounded-lg border"
          style={{
            backgroundColor: "oklch(0.17 0.009 230)",
            borderColor: "oklch(0.23 0.009 230)",
            color: "oklch(0.55 0.008 230)",
          }}
          data-ocid="reports.empty_state"
        >
          No reports submitted yet.
        </div>
      ) : (
        <div className="flex flex-col gap-3" data-ocid="reports.list">
          {(reports ?? []).map((report, i) => {
            const key = String(report.id);
            const expanded = expandedId === key;
            const ts = new Date(Number(report.timestamp) / 1_000_000);
            const linkedIncident = incidents?.find(
              (inc) => inc.id === report.incidentId,
            );
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
                className="rounded-lg border overflow-hidden"
                style={{
                  backgroundColor: "oklch(0.17 0.009 230)",
                  borderColor: expanded
                    ? "oklch(0.35 0.12 24)"
                    : "oklch(0.23 0.009 230)",
                }}
                data-ocid={`reports.item.${i + 1}`}
              >
                <button
                  type="button"
                  className="w-full px-5 py-4 flex items-start justify-between gap-4 text-left hover:bg-white/5 transition-colors"
                  onClick={() => setExpandedId(expanded ? null : key)}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <FileText
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: "oklch(0.58 0.20 24)" }}
                    />
                    <div className="min-w-0">
                      <p
                        className="font-semibold"
                        style={{ color: "oklch(0.92 0.005 230)" }}
                      >
                        {report.title}
                      </p>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span
                          className="text-xs"
                          style={{ color: "oklch(0.50 0.008 230)" }}
                        >
                          {ts.toLocaleDateString()} at{" "}
                          {ts.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {linkedIncident && (
                          <span
                            className="text-xs px-2 py-0.5 rounded"
                            style={{
                              backgroundColor: "oklch(0.22 0.09 24)",
                              color: "oklch(0.72 0.18 24)",
                            }}
                          >
                            {linkedIncident.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {expanded ? (
                    <ChevronUp
                      className="w-4 h-4 shrink-0"
                      style={{ color: "oklch(0.50 0.008 230)" }}
                    />
                  ) : (
                    <ChevronDown
                      className="w-4 h-4 shrink-0"
                      style={{ color: "oklch(0.50 0.008 230)" }}
                    />
                  )}
                </button>
                <AnimatePresence>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div
                        className="px-5 pb-5 border-t"
                        style={{ borderColor: "oklch(0.23 0.009 230)" }}
                      >
                        <p
                          className="text-sm leading-relaxed pt-4"
                          style={{ color: "oklch(0.72 0.008 230)" }}
                        >
                          {report.content}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
