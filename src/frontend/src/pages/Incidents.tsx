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
import { Edit2, Filter, Plus, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { IncidentType, SeverityType, StatusType } from "../backend";
import { SeverityBadge, StatusBadge } from "../components/SeverityBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateIncident,
  useIncidents,
  useUpdateIncidentStatus,
  useUserRole,
} from "../hooks/useQueries";

const INCIDENT_TYPES = Object.values(IncidentType);
const SEVERITY_TYPES = Object.values(SeverityType);
const STATUS_TYPES = Object.values(StatusType);

export function Incidents() {
  const { data: incidents, isLoading } = useIncidents();
  const { data: role } = useUserRole();
  const { identity } = useInternetIdentity();
  const createIncident = useCreateIncident();
  const updateStatus = useUpdateIncidentStatus();

  const isLoggedIn = !!identity;
  const canEdit =
    isLoggedIn && (role === "admin" || role === "responder" || role === "user");

  const [search, setSearch] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);

  const [form, setForm] = useState({
    name: "",
    incidentType: IncidentType.other,
    severity: SeverityType.medium,
    location: "",
    description: "",
  });

  const filtered = (incidents ?? []).filter((i) => {
    const matchSearch =
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.location.toLowerCase().includes(search.toLowerCase());
    const matchSev =
      filterSeverity === "all" || (i.severity as string) === filterSeverity;
    const matchStatus =
      filterStatus === "all" || (i.status as string) === filterStatus;
    return matchSearch && matchSev && matchStatus;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createIncident.mutateAsync(form);
      toast.success("Incident created successfully");
      setShowForm(false);
      setForm({
        name: "",
        incidentType: IncidentType.other,
        severity: SeverityType.medium,
        location: "",
        description: "",
      });
    } catch {
      toast.error("Failed to create incident");
    }
  }

  async function handleStatusChange(id: bigint, status: StatusType) {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success("Status updated");
      setEditingId(null);
    } catch {
      toast.error("Failed to update status");
    }
  }

  return (
    <div
      className="max-w-screen-xl mx-auto px-4 py-6"
      data-ocid="incidents.page"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ color: "oklch(0.95 0.005 230)" }}
          >
            Incidents
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "oklch(0.55 0.008 230)" }}
          >
            Monitor and manage all disaster incidents
          </p>
        </div>
        {canEdit && (
          <Button
            onClick={() => setShowForm(!showForm)}
            className="gap-2"
            style={{
              backgroundColor: "oklch(0.58 0.20 24)",
              color: "oklch(0.97 0 0)",
              border: "none",
            }}
            data-ocid="incidents.open_modal_button"
          >
            <Plus className="w-4 h-4" />
            New Incident
          </Button>
        )}
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleCreate}
            className="rounded-lg border p-5 mb-5 overflow-hidden"
            style={{
              backgroundColor: "oklch(0.17 0.009 230)",
              borderColor: "oklch(0.35 0.12 24)",
            }}
            data-ocid="incidents.modal"
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                className="font-bold"
                style={{ color: "oklch(0.95 0.005 230)" }}
              >
                New Incident Report
              </h2>
              <button type="button" onClick={() => setShowForm(false)}>
                <X
                  className="w-4 h-4"
                  style={{ color: "oklch(0.55 0.008 230)" }}
                />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Incident Name
                </Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Riverside Flash Flood"
                  className="mt-1"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="incidents.input"
                />
              </div>
              <div>
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Type
                </Label>
                <Select
                  value={form.incidentType}
                  onValueChange={(v) =>
                    setForm({ ...form, incidentType: v as IncidentType })
                  }
                >
                  <SelectTrigger
                    className="mt-1"
                    style={{
                      backgroundColor: "oklch(0.20 0.009 230)",
                      borderColor: "oklch(0.30 0.009 230)",
                      color: "oklch(0.92 0.005 230)",
                    }}
                    data-ocid="incidents.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {INCIDENT_TYPES.map((t) => (
                      <SelectItem key={t} value={t} className="capitalize">
                        {t}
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
                  Severity
                </Label>
                <Select
                  value={form.severity}
                  onValueChange={(v) =>
                    setForm({ ...form, severity: v as SeverityType })
                  }
                >
                  <SelectTrigger
                    className="mt-1"
                    style={{
                      backgroundColor: "oklch(0.20 0.009 230)",
                      borderColor: "oklch(0.30 0.009 230)",
                      color: "oklch(0.92 0.005 230)",
                    }}
                    data-ocid="incidents.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SEVERITY_TYPES.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Location
                </Label>
                <Input
                  required
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  placeholder="e.g., District 4, Zone B"
                  className="mt-1"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="incidents.input"
                />
              </div>
              <div className="md:col-span-2">
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Description
                </Label>
                <Textarea
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the incident..."
                  rows={3}
                  className="mt-1 resize-none"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="incidents.textarea"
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
                data-ocid="incidents.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createIncident.isPending}
                style={{
                  backgroundColor: "oklch(0.58 0.20 24)",
                  color: "oklch(0.97 0 0)",
                  border: "none",
                }}
                data-ocid="incidents.submit_button"
              >
                {createIncident.isPending ? "Creating..." : "Create Incident"}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "oklch(0.45 0.008 230)" }}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search incidents..."
            className="pl-9"
            style={{
              backgroundColor: "oklch(0.17 0.009 230)",
              borderColor: "oklch(0.23 0.009 230)",
              color: "oklch(0.92 0.005 230)",
            }}
            data-ocid="incidents.search_input"
          />
        </div>
        <Select value={filterSeverity} onValueChange={setFilterSeverity}>
          <SelectTrigger
            className="w-36"
            style={{
              backgroundColor: "oklch(0.17 0.009 230)",
              borderColor: "oklch(0.23 0.009 230)",
              color: "oklch(0.92 0.005 230)",
            }}
            data-ocid="incidents.select"
          >
            <Filter className="w-3.5 h-3.5 mr-1" />
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            {SEVERITY_TYPES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger
            className="w-36"
            style={{
              backgroundColor: "oklch(0.17 0.009 230)",
              borderColor: "oklch(0.23 0.009 230)",
              color: "oklch(0.92 0.005 230)",
            }}
            data-ocid="incidents.select"
          >
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUS_TYPES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Incidents List */}
      {isLoading ? (
        <div
          className="text-center py-12"
          style={{ color: "oklch(0.55 0.008 230)" }}
          data-ocid="incidents.loading_state"
        >
          Loading incidents...
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-12 rounded-lg border"
          style={{
            backgroundColor: "oklch(0.17 0.009 230)",
            borderColor: "oklch(0.23 0.009 230)",
            color: "oklch(0.55 0.008 230)",
          }}
          data-ocid="incidents.empty_state"
        >
          No incidents found matching your criteria.
        </div>
      ) : (
        <div className="flex flex-col gap-3" data-ocid="incidents.list">
          {filtered.map((incident, i) => (
            <motion.div
              key={String(incident.id)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.04 }}
              className="rounded-lg border p-5"
              style={{
                backgroundColor: "oklch(0.17 0.009 230)",
                borderColor: "oklch(0.23 0.009 230)",
              }}
              data-ocid={`incidents.item.${i + 1}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3
                      className="font-semibold"
                      style={{ color: "oklch(0.92 0.005 230)" }}
                    >
                      {incident.name}
                    </h3>
                    <SeverityBadge severity={incident.severity as string} />
                    <StatusBadge status={incident.status as string} />
                  </div>
                  <div
                    className="flex items-center gap-4 mt-2 text-xs flex-wrap"
                    style={{ color: "oklch(0.55 0.008 230)" }}
                  >
                    <span className="capitalize">📍 {incident.location}</span>
                    <span className="capitalize">
                      🔖 {incident.incidentType as string}
                    </span>
                    <span>
                      🕐{" "}
                      {new Date(
                        Number(incident.timestamp) / 1_000_000,
                      ).toLocaleString()}
                    </span>
                  </div>
                  <p
                    className="text-sm mt-2 line-clamp-2"
                    style={{ color: "oklch(0.65 0.008 230)" }}
                  >
                    {incident.description}
                  </p>
                </div>
                {canEdit && (
                  <div className="shrink-0">
                    {editingId === incident.id ? (
                      <div className="flex flex-col gap-1.5">
                        {STATUS_TYPES.map((s) => (
                          <button
                            type="button"
                            key={s}
                            onClick={() =>
                              handleStatusChange(incident.id, s as StatusType)
                            }
                            className="text-xs px-2 py-1 rounded capitalize hover:opacity-80 transition-opacity"
                            style={{
                              backgroundColor: "oklch(0.23 0.009 230)",
                              color: "oklch(0.78 0.008 230)",
                            }}
                          >
                            → {s}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="text-xs"
                          style={{ color: "oklch(0.50 0.008 230)" }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingId(incident.id)}
                        className="gap-1.5"
                        style={{
                          borderColor: "oklch(0.30 0.009 230)",
                          color: "oklch(0.65 0.008 230)",
                        }}
                        data-ocid={`incidents.edit_button.${i + 1}`}
                      >
                        <Edit2 className="w-3 h-3" />
                        Update
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
