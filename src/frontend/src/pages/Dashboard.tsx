import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Heart,
  Package,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { ResourceCategory, StatusType } from "../backend";
import { SeverityBadge, StatusBadge } from "../components/SeverityBadge";
import {
  useDashboardStats,
  useIncidents,
  useReports,
  useResources,
} from "../hooks/useQueries";

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
  delay,
}: {
  icon: any;
  label: string;
  value: string | number;
  accent: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-lg p-5 border flex flex-col gap-2"
      style={{
        backgroundColor: "oklch(0.17 0.009 230)",
        borderColor: "oklch(0.23 0.009 230)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="text-xs font-bold tracking-widest uppercase"
          style={{ color: "oklch(0.55 0.008 230)" }}
        >
          {label}
        </span>
        <div
          className="w-8 h-8 rounded flex items-center justify-center"
          style={{ backgroundColor: `${accent}22` }}
        >
          <Icon className="w-4 h-4" style={{ color: accent }} />
        </div>
      </div>
      <div
        className="text-4xl font-bold tracking-tight"
        style={{ color: "oklch(0.95 0.005 230)" }}
      >
        {value}
      </div>
      <div
        className="h-1 rounded-full w-full"
        style={{ backgroundColor: "oklch(0.23 0.009 230)" }}
      >
        <div
          className="h-1 rounded-full w-3/4"
          style={{ backgroundColor: accent }}
        />
      </div>
    </motion.div>
  );
}

function ResourceBar({
  label,
  value,
  max,
  color,
}: { label: string; value: number; max: number; color: string }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-3">
      <span
        className="w-20 text-xs font-medium shrink-0"
        style={{ color: "oklch(0.65 0.008 230)" }}
      >
        {label}
      </span>
      <div
        className="flex-1 h-5 rounded overflow-hidden"
        style={{ backgroundColor: "oklch(0.23 0.009 230)" }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="h-full rounded"
          style={{ backgroundColor: color }}
        />
      </div>
      <span
        className="w-8 text-xs font-bold"
        style={{ color: "oklch(0.78 0.008 230)" }}
      >
        {value}
      </span>
    </div>
  );
}

export function Dashboard() {
  const { data: stats } = useDashboardStats();
  const { data: incidents } = useIncidents();
  const { data: resources } = useResources();
  const { data: reports } = useReports();
  const [expandedReport, setExpandedReport] = useState<string | null>(null);

  const activeIncidents =
    incidents?.filter((i) => i.status === StatusType.active) ?? [];

  const resourceCounts = {
    [ResourceCategory.water]:
      resources
        ?.filter((r) => r.category === ResourceCategory.water)
        .reduce((s, r) => s + Number(r.quantity), 0) ?? 0,
    [ResourceCategory.medical]:
      resources
        ?.filter((r) => r.category === ResourceCategory.medical)
        .reduce((s, r) => s + Number(r.quantity), 0) ?? 0,
    [ResourceCategory.shelter]:
      resources
        ?.filter((r) => r.category === ResourceCategory.shelter)
        .reduce((s, r) => s + Number(r.quantity), 0) ?? 0,
    [ResourceCategory.equipment]:
      resources
        ?.filter((r) => r.category === ResourceCategory.equipment)
        .reduce((s, r) => s + Number(r.quantity), 0) ?? 0,
  };
  const maxResource = Math.max(...Object.values(resourceCounts), 1);

  return (
    <div
      className="max-w-screen-xl mx-auto px-4 py-6"
      data-ocid="dashboard.page"
    >
      {/* Page Title */}
      <div className="mb-6">
        <h1
          className="text-2xl font-bold"
          style={{ color: "oklch(0.95 0.005 230)" }}
        >
          Operations Dashboard
        </h1>
        <p className="text-sm mt-1" style={{ color: "oklch(0.55 0.008 230)" }}>
          Real-time emergency operations overview —{" "}
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Stat Cards */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
        data-ocid="dashboard.section"
      >
        <StatCard
          icon={AlertTriangle}
          label="Active Alerts"
          value={Number(stats?.activeIncidents ?? 3)}
          accent="oklch(0.58 0.20 24)"
          delay={0}
        />
        <StatCard
          icon={Users}
          label="Personnel Deployed"
          value={Number(stats?.deployedPersonnel ?? 147)}
          accent="oklch(0.78 0.16 75)"
          delay={0.1}
        />
        <StatCard
          icon={Package}
          label="Resources Active"
          value={Number(stats?.activeResources ?? 26)}
          accent="oklch(0.55 0.15 200)"
          delay={0.2}
        />
        <StatCard
          icon={Heart}
          label="Volunteers Ready"
          value={Number(stats?.availableVolunteers ?? 3)}
          accent="oklch(0.65 0.12 140)"
          delay={0.3}
        />
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Incidents + Resources + Reports */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Active Incidents Table */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="rounded-lg border overflow-hidden"
            style={{
              backgroundColor: "oklch(0.17 0.009 230)",
              borderColor: "oklch(0.23 0.009 230)",
            }}
            data-ocid="dashboard.table"
          >
            <div
              className="px-5 py-4 border-b flex items-center justify-between"
              style={{ borderColor: "oklch(0.23 0.009 230)" }}
            >
              <h2
                className="text-xs font-bold tracking-widest uppercase"
                style={{ color: "oklch(0.55 0.008 230)" }}
              >
                Active Incidents
              </h2>
              <span
                className="px-2 py-0.5 rounded text-xs font-bold"
                style={{
                  backgroundColor: "oklch(0.22 0.09 24)",
                  color: "oklch(0.72 0.18 24)",
                }}
              >
                {activeIncidents.length} Active
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr
                    style={{ borderBottom: "1px solid oklch(0.23 0.009 230)" }}
                  >
                    {["Incident", "Type", "Severity", "Location", "Status"].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-bold tracking-widest uppercase"
                          style={{ color: "oklch(0.45 0.008 230)" }}
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {(incidents ?? []).slice(0, 5).map((incident, i) => (
                    <tr
                      key={String(incident.id)}
                      className="transition-colors hover:bg-white/5"
                      style={{
                        borderBottom:
                          i < 4 ? "1px solid oklch(0.20 0.009 230)" : undefined,
                      }}
                      data-ocid={`dashboard.row.${i + 1}`}
                    >
                      <td
                        className="px-4 py-3 font-medium"
                        style={{ color: "oklch(0.88 0.005 230)" }}
                      >
                        <div className="max-w-[160px] truncate">
                          {incident.name}
                        </div>
                      </td>
                      <td
                        className="px-4 py-3 capitalize"
                        style={{ color: "oklch(0.65 0.008 230)" }}
                      >
                        {incident.incidentType as string}
                      </td>
                      <td className="px-4 py-3">
                        <SeverityBadge severity={incident.severity as string} />
                      </td>
                      <td
                        className="px-4 py-3"
                        style={{ color: "oklch(0.65 0.008 230)" }}
                      >
                        <div className="max-w-[140px] truncate">
                          {incident.location}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={incident.status as string} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Resource Status Chart */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="rounded-lg border p-5"
            style={{
              backgroundColor: "oklch(0.17 0.009 230)",
              borderColor: "oklch(0.23 0.009 230)",
            }}
            data-ocid="dashboard.panel"
          >
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp
                className="w-4 h-4"
                style={{ color: "oklch(0.78 0.16 75)" }}
              />
              <h2
                className="text-xs font-bold tracking-widest uppercase"
                style={{ color: "oklch(0.55 0.008 230)" }}
              >
                Resource Status
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              <ResourceBar
                label="Water"
                value={resourceCounts[ResourceCategory.water]}
                max={maxResource}
                color="oklch(0.55 0.15 200)"
              />
              <ResourceBar
                label="Medical"
                value={resourceCounts[ResourceCategory.medical]}
                max={maxResource}
                color="oklch(0.58 0.20 24)"
              />
              <ResourceBar
                label="Shelter"
                value={resourceCounts[ResourceCategory.shelter]}
                max={maxResource}
                color="oklch(0.65 0.12 140)"
              />
              <ResourceBar
                label="Equipment"
                value={resourceCounts[ResourceCategory.equipment]}
                max={maxResource}
                color="oklch(0.78 0.16 75)"
              />
            </div>
          </motion.div>
        </div>

        {/* Right: Recent Reports */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-lg border overflow-hidden"
          style={{
            backgroundColor: "oklch(0.17 0.009 230)",
            borderColor: "oklch(0.23 0.009 230)",
          }}
          data-ocid="dashboard.section"
        >
          <div
            className="px-5 py-4 border-b"
            style={{ borderColor: "oklch(0.23 0.009 230)" }}
          >
            <h2
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: "oklch(0.55 0.008 230)" }}
            >
              Recent Reports
            </h2>
          </div>
          <div
            className="divide-y"
            style={{ borderColor: "oklch(0.20 0.009 230)" }}
          >
            {(reports ?? []).slice(0, 5).map((report, i) => {
              const key = String(report.id);
              const expanded = expandedReport === key;
              const ts = new Date(Number(report.timestamp) / 1_000_000);
              return (
                <div key={key} data-ocid={`dashboard.item.${i + 1}`}>
                  <button
                    type="button"
                    className="w-full px-5 py-4 flex items-start justify-between gap-2 text-left hover:bg-white/5 transition-colors"
                    onClick={() => setExpandedReport(expanded ? null : key)}
                  >
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium truncate"
                        style={{ color: "oklch(0.88 0.005 230)" }}
                      >
                        {report.title}
                      </p>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: "oklch(0.50 0.008 230)" }}
                      >
                        {ts.toLocaleDateString()}{" "}
                        {ts.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    {expanded ? (
                      <ChevronUp
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: "oklch(0.50 0.008 230)" }}
                      />
                    ) : (
                      <ChevronDown
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: "oklch(0.50 0.008 230)" }}
                      />
                    )}
                  </button>
                  {expanded && (
                    <div className="px-5 pb-4">
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: "oklch(0.65 0.008 230)" }}
                      >
                        {report.content}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
