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
import { Plus, UserCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { VolunteerStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAssignVolunteer,
  useIncidents,
  useRegisterVolunteer,
  useUserRole,
  useVolunteers,
} from "../hooks/useQueries";

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  [VolunteerStatus.available]: {
    label: "Available",
    color: "oklch(0.65 0.12 140)",
    bg: "oklch(0.20 0.04 140)",
  },
  [VolunteerStatus.deployed]: {
    label: "Deployed",
    color: "oklch(0.78 0.16 75)",
    bg: "oklch(0.24 0.08 75)",
  },
  [VolunteerStatus.unavailable]: {
    label: "Unavailable",
    color: "oklch(0.55 0.008 230)",
    bg: "oklch(0.19 0.008 230)",
  },
};

export function Volunteers() {
  const { data: volunteers, isLoading } = useVolunteers();
  const { data: incidents } = useIncidents();
  const { data: role } = useUserRole();
  const { identity } = useInternetIdentity();
  const register = useRegisterVolunteer();
  const assign = useAssignVolunteer();

  const isLoggedIn = !!identity;
  const canAssign = isLoggedIn && (role === "admin" || role === "user");

  const [showForm, setShowForm] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [form, setForm] = useState({
    name: "",
    contactInfo: "",
    skills: [] as string[],
  });

  function addSkill() {
    const s = skillInput.trim();
    if (s && !form.skills.includes(s)) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, s] }));
      setSkillInput("");
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    try {
      await register.mutateAsync(form);
      toast.success("Volunteer registered successfully!");
      setShowForm(false);
      setForm({ name: "", contactInfo: "", skills: [] });
    } catch {
      toast.error("Failed to register volunteer");
    }
  }

  async function handleAssign(volunteerId: bigint, incidentIdStr: string) {
    try {
      await assign.mutateAsync({
        volunteerId,
        incidentId:
          incidentIdStr === "none" ? null : BigInt(Number(incidentIdStr)),
      });
      toast.success("Assignment updated");
    } catch {
      toast.error("Failed to assign volunteer");
    }
  }

  return (
    <div
      className="max-w-screen-xl mx-auto px-4 py-6"
      data-ocid="volunteers.page"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ color: "oklch(0.95 0.005 230)" }}
          >
            Volunteers
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "oklch(0.55 0.008 230)" }}
          >
            Manage volunteer roster and incident assignments
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="gap-2"
          style={{
            backgroundColor: "oklch(0.58 0.20 24)",
            color: "oklch(0.97 0 0)",
            border: "none",
          }}
          data-ocid="volunteers.open_modal_button"
        >
          <Plus className="w-4 h-4" /> Register
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleRegister}
            className="rounded-lg border p-5 mb-5 overflow-hidden"
            style={{
              backgroundColor: "oklch(0.17 0.009 230)",
              borderColor: "oklch(0.35 0.12 24)",
            }}
            data-ocid="volunteers.modal"
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                className="font-bold"
                style={{ color: "oklch(0.95 0.005 230)" }}
              >
                Volunteer Registration
              </h2>
              <button type="button" onClick={() => setShowForm(false)}>
                <X
                  className="w-4 h-4"
                  style={{ color: "oklch(0.55 0.008 230)" }}
                />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Full Name
                </Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="mt-1"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="volunteers.input"
                />
              </div>
              <div>
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Contact Info
                </Label>
                <Input
                  required
                  value={form.contactInfo}
                  onChange={(e) =>
                    setForm({ ...form, contactInfo: e.target.value })
                  }
                  placeholder="Email or phone"
                  className="mt-1"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="volunteers.input"
                />
              </div>
              <div className="md:col-span-2">
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Skills
                </Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Type a skill and press Enter"
                    style={{
                      backgroundColor: "oklch(0.20 0.009 230)",
                      borderColor: "oklch(0.30 0.009 230)",
                      color: "oklch(0.92 0.005 230)",
                    }}
                    data-ocid="volunteers.input"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addSkill}
                    style={{
                      borderColor: "oklch(0.30 0.009 230)",
                      color: "oklch(0.65 0.008 230)",
                    }}
                  >
                    Add
                  </Button>
                </div>
                {form.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {form.skills.map((s) => (
                      <span
                        key={s}
                        className="flex items-center gap-1 px-2 py-0.5 rounded text-xs"
                        style={{
                          backgroundColor: "oklch(0.23 0.009 230)",
                          color: "oklch(0.78 0.008 230)",
                        }}
                      >
                        {s}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              skills: prev.skills.filter((x) => x !== s),
                            }))
                          }
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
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
                data-ocid="volunteers.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={register.isPending}
                style={{
                  backgroundColor: "oklch(0.58 0.20 24)",
                  color: "oklch(0.97 0 0)",
                  border: "none",
                }}
                data-ocid="volunteers.submit_button"
              >
                {register.isPending ? "Registering..." : "Register Volunteer"}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {Object.values(VolunteerStatus).map((s) => {
          const count = (volunteers ?? []).filter(
            (v) => (v.status as string) === s,
          ).length;
          const sc = STATUS_CONFIG[s];
          return (
            <div
              key={s}
              className="rounded-lg border p-4 text-center"
              style={{
                backgroundColor: "oklch(0.17 0.009 230)",
                borderColor: "oklch(0.23 0.009 230)",
              }}
            >
              <div className="text-2xl font-bold" style={{ color: sc.color }}>
                {count}
              </div>
              <div
                className="text-xs font-bold tracking-widest mt-1"
                style={{ color: "oklch(0.50 0.008 230)" }}
              >
                {s.toUpperCase()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Volunteer List */}
      {isLoading ? (
        <div
          className="text-center py-12"
          style={{ color: "oklch(0.55 0.008 230)" }}
          data-ocid="volunteers.loading_state"
        >
          Loading volunteers...
        </div>
      ) : (volunteers ?? []).length === 0 ? (
        <div
          className="text-center py-12 rounded-lg border"
          style={{
            backgroundColor: "oklch(0.17 0.009 230)",
            borderColor: "oklch(0.23 0.009 230)",
            color: "oklch(0.55 0.008 230)",
          }}
          data-ocid="volunteers.empty_state"
        >
          No volunteers registered yet.
        </div>
      ) : (
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="volunteers.list"
        >
          {(volunteers ?? []).map((volunteer, i) => {
            const sc =
              STATUS_CONFIG[volunteer.status as string] ??
              STATUS_CONFIG[VolunteerStatus.unavailable];
            const assignedIncident = incidents?.find(
              (inc) => inc.id === volunteer.assignedIncident,
            );
            return (
              <motion.div
                key={String(volunteer.id)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
                className="rounded-lg border p-4"
                style={{
                  backgroundColor: "oklch(0.17 0.009 230)",
                  borderColor: "oklch(0.23 0.009 230)",
                }}
                data-ocid={`volunteers.item.${i + 1}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
                      style={{
                        backgroundColor: "oklch(0.23 0.009 230)",
                        color: sc.color,
                      }}
                    >
                      {volunteer.name.charAt(0)}
                    </div>
                    <div>
                      <p
                        className="font-semibold text-sm"
                        style={{ color: "oklch(0.92 0.005 230)" }}
                      >
                        {volunteer.name}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: "oklch(0.50 0.008 230)" }}
                      >
                        {volunteer.contactInfo}
                      </p>
                    </div>
                  </div>
                  <span
                    className="text-xs px-2 py-0.5 rounded font-bold"
                    style={{ backgroundColor: sc.bg, color: sc.color }}
                  >
                    {sc.label}
                  </span>
                </div>
                {volunteer.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {volunteer.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded text-xs"
                        style={{
                          backgroundColor: "oklch(0.23 0.009 230)",
                          color: "oklch(0.65 0.008 230)",
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
                {assignedIncident && (
                  <div
                    className="mt-3 flex items-center gap-1.5 text-xs"
                    style={{ color: "oklch(0.65 0.008 230)" }}
                  >
                    <UserCheck
                      className="w-3 h-3"
                      style={{ color: "oklch(0.78 0.16 75)" }}
                    />
                    <span className="truncate">{assignedIncident.name}</span>
                  </div>
                )}
                {canAssign && (
                  <div className="mt-3">
                    <Select
                      value={
                        volunteer.assignedIncident
                          ? String(volunteer.assignedIncident)
                          : "none"
                      }
                      onValueChange={(v) => handleAssign(volunteer.id, v)}
                    >
                      <SelectTrigger
                        className="h-7 text-xs"
                        style={{
                          backgroundColor: "oklch(0.20 0.009 230)",
                          borderColor: "oklch(0.30 0.009 230)",
                          color: "oklch(0.78 0.008 230)",
                        }}
                        data-ocid={`volunteers.select.${i + 1}`}
                      >
                        <SelectValue placeholder="Assign to incident" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {(incidents ?? [])
                          .filter((inc) => (inc.status as string) === "active")
                          .map((inc) => (
                            <SelectItem
                              key={String(inc.id)}
                              value={String(inc.id)}
                              className="max-w-[200px]"
                            >
                              <span className="truncate">{inc.name}</span>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
