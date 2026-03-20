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
import { Package, Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ResourceCategory, ResourceStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateResource,
  useResources,
  useUpdateResourceStatus,
  useUserRole,
} from "../hooks/useQueries";

const CATEGORY_COLORS: Record<string, string> = {
  [ResourceCategory.water]: "oklch(0.55 0.15 200)",
  [ResourceCategory.medical]: "oklch(0.58 0.20 24)",
  [ResourceCategory.shelter]: "oklch(0.65 0.12 140)",
  [ResourceCategory.equipment]: "oklch(0.78 0.16 75)",
};

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  [ResourceStatus.available]: {
    label: "Available",
    color: "oklch(0.65 0.12 140)",
    bg: "oklch(0.20 0.04 140)",
  },
  [ResourceStatus.deployed]: {
    label: "Deployed",
    color: "oklch(0.78 0.16 75)",
    bg: "oklch(0.24 0.08 75)",
  },
  [ResourceStatus.depleted]: {
    label: "Depleted",
    color: "oklch(0.55 0.008 230)",
    bg: "oklch(0.19 0.008 230)",
  },
};

export function Resources() {
  const { data: resources, isLoading } = useResources();
  const { data: role } = useUserRole();
  const { identity } = useInternetIdentity();
  const createResource = useCreateResource();
  const updateStatus = useUpdateResourceStatus();

  const canEdit = !!identity && (role === "admin" || role === "user");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: ResourceCategory.water,
    quantity: "1",
  });

  const grouped = Object.values(ResourceCategory).reduce(
    (acc, cat) => {
      acc[cat] = (resources ?? []).filter(
        (r) => (r.category as string) === cat,
      );
      return acc;
    },
    {} as Record<string, import("../backend").Resource[]>,
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createResource.mutateAsync({
        ...form,
        quantity: BigInt(Number(form.quantity)),
      });
      toast.success("Resource added successfully");
      setShowForm(false);
      setForm({ name: "", category: ResourceCategory.water, quantity: "1" });
    } catch {
      toast.error("Failed to add resource");
    }
  }

  async function handleStatusChange(id: bigint, status: ResourceStatus) {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update");
    }
  }

  return (
    <div
      className="max-w-screen-xl mx-auto px-4 py-6"
      data-ocid="resources.page"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1
            className="text-2xl font-bold"
            style={{ color: "oklch(0.95 0.005 230)" }}
          >
            Resources
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "oklch(0.55 0.008 230)" }}
          >
            Inventory and deployment status of all emergency resources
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
            data-ocid="resources.open_modal_button"
          >
            <Plus className="w-4 h-4" /> Add Resource
          </Button>
        )}
      </div>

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
            data-ocid="resources.modal"
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                className="font-bold"
                style={{ color: "oklch(0.95 0.005 230)" }}
              >
                Add Resource
              </h2>
              <button type="button" onClick={() => setShowForm(false)}>
                <X
                  className="w-4 h-4"
                  style={{ color: "oklch(0.55 0.008 230)" }}
                />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Resource Name
                </Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Water Tanker"
                  className="mt-1"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="resources.input"
                />
              </div>
              <div>
                <Label
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.008 230)" }}
                >
                  Category
                </Label>
                <Select
                  value={form.category}
                  onValueChange={(v) =>
                    setForm({ ...form, category: v as ResourceCategory })
                  }
                >
                  <SelectTrigger
                    className="mt-1"
                    style={{
                      backgroundColor: "oklch(0.20 0.009 230)",
                      borderColor: "oklch(0.30 0.009 230)",
                      color: "oklch(0.92 0.005 230)",
                    }}
                    data-ocid="resources.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(ResourceCategory).map((c) => (
                      <SelectItem key={c} value={c} className="capitalize">
                        {c}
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
                  Quantity
                </Label>
                <Input
                  required
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                  className="mt-1"
                  style={{
                    backgroundColor: "oklch(0.20 0.009 230)",
                    borderColor: "oklch(0.30 0.009 230)",
                    color: "oklch(0.92 0.005 230)",
                  }}
                  data-ocid="resources.input"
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
                data-ocid="resources.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createResource.isPending}
                style={{
                  backgroundColor: "oklch(0.58 0.20 24)",
                  color: "oklch(0.97 0 0)",
                  border: "none",
                }}
                data-ocid="resources.submit_button"
              >
                {createResource.isPending ? "Adding..." : "Add Resource"}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {isLoading ? (
        <div
          className="text-center py-12"
          style={{ color: "oklch(0.55 0.008 230)" }}
          data-ocid="resources.loading_state"
        >
          Loading resources...
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {Object.values(ResourceCategory).map((cat) => {
            const items = grouped[cat] ?? [];
            const color = CATEGORY_COLORS[cat];
            return (
              <div key={cat} data-ocid="resources.section">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <h2
                    className="text-xs font-bold tracking-widest uppercase"
                    style={{ color: "oklch(0.55 0.008 230)" }}
                  >
                    {cat}
                  </h2>
                  <span
                    className="text-xs px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: "oklch(0.20 0.009 230)",
                      color: "oklch(0.55 0.008 230)",
                    }}
                  >
                    {items.length} items
                  </span>
                </div>
                {items.length === 0 ? (
                  <div
                    className="rounded-lg border px-5 py-4 text-sm"
                    style={{
                      backgroundColor: "oklch(0.17 0.009 230)",
                      borderColor: "oklch(0.23 0.009 230)",
                      color: "oklch(0.45 0.008 230)",
                    }}
                    data-ocid="resources.empty_state"
                  >
                    No {cat} resources registered.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {items.map((resource, i) => {
                      const sc =
                        STATUS_CONFIG[resource.status as string] ??
                        STATUS_CONFIG[ResourceStatus.available];
                      return (
                        <motion.div
                          key={String(resource.id)}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25, delay: i * 0.04 }}
                          className="rounded-lg border p-4"
                          style={{
                            backgroundColor: "oklch(0.17 0.009 230)",
                            borderColor: "oklch(0.23 0.009 230)",
                          }}
                          data-ocid={`resources.item.${i + 1}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Package
                                className="w-4 h-4 shrink-0"
                                style={{ color }}
                              />
                              <span
                                className="font-medium text-sm"
                                style={{ color: "oklch(0.88 0.005 230)" }}
                              >
                                {resource.name}
                              </span>
                            </div>
                            <span
                              className="text-xs px-2 py-0.5 rounded font-bold shrink-0"
                              style={{
                                backgroundColor: sc.bg,
                                color: sc.color,
                              }}
                            >
                              {sc.label}
                            </span>
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <span
                              className="text-xs"
                              style={{ color: "oklch(0.55 0.008 230)" }}
                            >
                              Qty:{" "}
                              <span
                                className="font-bold"
                                style={{ color: "oklch(0.78 0.008 230)" }}
                              >
                                {String(resource.quantity)}
                              </span>
                            </span>
                            {canEdit && (
                              <Select
                                value={resource.status as string}
                                onValueChange={(v) =>
                                  handleStatusChange(
                                    resource.id,
                                    v as ResourceStatus,
                                  )
                                }
                              >
                                <SelectTrigger
                                  className="h-6 text-xs w-28 px-2"
                                  style={{
                                    backgroundColor: "oklch(0.20 0.009 230)",
                                    borderColor: "oklch(0.30 0.009 230)",
                                    color: "oklch(0.78 0.008 230)",
                                  }}
                                  data-ocid={`resources.select.${i + 1}`}
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.values(ResourceStatus).map((s) => (
                                    <SelectItem
                                      key={s}
                                      value={s}
                                      className="capitalize"
                                    >
                                      {s}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
