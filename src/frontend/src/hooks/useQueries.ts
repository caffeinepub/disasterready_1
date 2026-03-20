import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  DashboardStats,
  Incident,
  Report,
  Resource,
  Volunteer,
} from "../backend";
import {
  type IncidentType,
  type ResourceCategory,
  type ResourceStatus,
  type SeverityType,
  type StatusType,
  VolunteerStatus,
} from "../backend";
import {
  mockIncidents,
  mockReports,
  mockResources,
  mockStats,
  mockVolunteers,
} from "../data/mockData";
import { useActor } from "./useActor";

function toMockIncidents(): Incident[] {
  return mockIncidents as unknown as Incident[];
}

export function useDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats>({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor) return mockStats as unknown as DashboardStats;
      try {
        return await actor.getDashboardStats();
      } catch {
        return mockStats as unknown as DashboardStats;
      }
    },
    enabled: !isFetching,
  });
}

export function useIncidents() {
  const { actor, isFetching } = useActor();
  return useQuery<Incident[]>({
    queryKey: ["incidents"],
    queryFn: async () => {
      if (!actor) return toMockIncidents();
      try {
        const data = await actor.getAllIncidents();
        return data.length > 0 ? data : toMockIncidents();
      } catch {
        return toMockIncidents();
      }
    },
    enabled: !isFetching,
  });
}

export function useResources() {
  const { actor, isFetching } = useActor();
  return useQuery<Resource[]>({
    queryKey: ["resources"],
    queryFn: async () => {
      if (!actor) return mockResources as unknown as Resource[];
      try {
        const data = await actor.getAllResources();
        return data.length > 0
          ? data
          : (mockResources as unknown as Resource[]);
      } catch {
        return mockResources as unknown as Resource[];
      }
    },
    enabled: !isFetching,
  });
}

export function useVolunteers() {
  const { actor, isFetching } = useActor();
  return useQuery<Volunteer[]>({
    queryKey: ["volunteers"],
    queryFn: async () => {
      if (!actor) return mockVolunteers as unknown as Volunteer[];
      try {
        const data = await actor.getAllVolunteers();
        return data.length > 0
          ? data
          : (mockVolunteers as unknown as Volunteer[]);
      } catch {
        return mockVolunteers as unknown as Volunteer[];
      }
    },
    enabled: !isFetching,
  });
}

export function useReports() {
  const { actor, isFetching } = useActor();
  return useQuery<Report[]>({
    queryKey: ["reports"],
    queryFn: async () => {
      if (!actor) return mockReports as unknown as Report[];
      try {
        const data = await actor.getReports();
        return data.length > 0 ? data : (mockReports as unknown as Report[]);
      } catch {
        return mockReports as unknown as Report[];
      }
    },
    enabled: !isFetching,
  });
}

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<string>({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return "guest";
      try {
        const role = await actor.getCallerUserRole();
        return role as unknown as string;
      } catch {
        return "guest";
      }
    },
    enabled: !isFetching,
  });
}

export function useCreateIncident() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      incidentType: IncidentType;
      severity: SeverityType;
      location: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createIncident(
        data.name,
        data.incidentType,
        data.severity,
        data.location,
        data.description,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["incidents"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useUpdateIncidentStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: StatusType }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updateIncidentStatus(id, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["incidents"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useCreateResource() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      category: ResourceCategory;
      quantity: bigint;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createResource(data.name, data.category, data.quantity);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["resources"] }),
  });
}

export function useUpdateResourceStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: { id: bigint; status: ResourceStatus }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updateResourceStatus(id, status);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["resources"] }),
  });
}

export function useRegisterVolunteer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      skills: string[];
      contactInfo: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.registerVolunteer(data.name, data.skills, data.contactInfo);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteers"] }),
  });
}

export function useAssignVolunteer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      volunteerId,
      incidentId,
    }: { volunteerId: bigint; incidentId: bigint | null }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.assignVolunteerToIncident(volunteerId, incidentId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["volunteers"] }),
  });
}

export function useSubmitReport() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      incidentId: bigint | null;
      title: string;
      content: string;
    }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.submitReport(data.incidentId, data.title, data.content);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reports"] }),
  });
}
