import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Incident {
    id: bigint;
    status: StatusType;
    name: string;
    description: string;
    timestamp: Time;
    severity: SeverityType;
    location: string;
    incidentType: IncidentType;
}
export interface Report {
    id: bigint;
    title: string;
    content: string;
    incidentId?: bigint;
    submittedBy: Principal;
    timestamp: Time;
}
export interface DashboardStats {
    activeIncidents: bigint;
    activeResources: bigint;
    deployedPersonnel: bigint;
    availableVolunteers: bigint;
}
export interface Resource {
    id: bigint;
    status: ResourceStatus;
    incidentId?: bigint;
    name: string;
    quantity: bigint;
    category: ResourceCategory;
}
export interface Volunteer {
    id: bigint;
    status: VolunteerStatus;
    assignedIncident?: bigint;
    principal: Principal;
    contactInfo: string;
    name: string;
    skills: Array<string>;
}
export interface UserProfile {
    name: string;
}
export enum IncidentType {
    flood = "flood",
    earthquake = "earthquake",
    other = "other",
    fire = "fire",
    hurricane = "hurricane"
}
export enum ResourceCategory {
    equipment = "equipment",
    shelter = "shelter",
    water = "water",
    medical = "medical"
}
export enum ResourceStatus {
    deployed = "deployed",
    available = "available",
    depleted = "depleted"
}
export enum SeverityType {
    low = "low",
    high = "high",
    critical = "critical",
    medium = "medium"
}
export enum StatusType {
    resolved = "resolved",
    active = "active",
    contained = "contained"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum VolunteerStatus {
    deployed = "deployed",
    available = "available",
    unavailable = "unavailable"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignResourceToIncident(resourceId: bigint, incidentId: bigint | null): Promise<void>;
    assignVolunteerToIncident(volunteerId: bigint, incidentId: bigint | null): Promise<void>;
    createIncident(name: string, incType: IncidentType, severity: SeverityType, location: string, description: string): Promise<bigint>;
    createResource(name: string, category: ResourceCategory, quantity: bigint): Promise<bigint>;
    getAllIncidents(): Promise<Array<Incident>>;
    getAllResources(): Promise<Array<Resource>>;
    getAllVolunteers(): Promise<Array<Volunteer>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<DashboardStats>;
    getIncidentById(id: bigint): Promise<Incident>;
    getReports(): Promise<Array<Report>>;
    getReportsByIncident(incidentId: bigint): Promise<Array<Report>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerVolunteer(name: string, skills: Array<string>, contactInfo: string): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitReport(incidentId: bigint | null, title: string, content: string): Promise<bigint>;
    updateIncidentStatus(id: bigint, status: StatusType): Promise<void>;
    updateResourceStatus(id: bigint, status: ResourceStatus): Promise<void>;
    updateVolunteerStatus(id: bigint, status: VolunteerStatus): Promise<void>;
}
