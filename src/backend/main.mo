import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Blob "mo:core/Blob";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  include MixinStorage();

  // Types and Categories
  public type IncidentType = { #hurricane; #flood; #fire; #earthquake; #other };
  public type SeverityType = { #low; #medium; #high; #critical };
  public type StatusType = { #active; #contained; #resolved };
  public type ResourceCategory = { #water; #medical; #shelter; #equipment };
  public type ResourceStatus = { #available; #deployed; #depleted };
  public type VolunteerStatus = { #available; #deployed; #unavailable };
  public type Report = {
    id : Nat;
    incidentId : ?Nat;
    title : Text;
    content : Text;
    submittedBy : Principal;
    timestamp : Time.Time;
  };

  public type Incident = {
    id : Nat;
    name : Text;
    incidentType : IncidentType;
    severity : SeverityType;
    location : Text;
    status : StatusType;
    description : Text;
    timestamp : Time.Time;
  };

  public type Resource = {
    id : Nat;
    name : Text;
    category : ResourceCategory;
    quantity : Nat;
    status : ResourceStatus;
    incidentId : ?Nat;
  };

  public type Volunteer = {
    id : Nat;
    name : Text;
    skills : [Text];
    contactInfo : Text;
    status : VolunteerStatus;
    assignedIncident : ?Nat;
    principal : Principal;
  };

  public type DashboardStats = {
    activeIncidents : Nat;
    deployedPersonnel : Nat;
    activeResources : Nat;
    availableVolunteers : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  module Incident {
    public func compareById(a : Incident, b : Incident) : Order.Order {
      Nat.compare(a.id, b.id);
    };
  };

  // Authorization state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextId = 1;

  // Persistent storage using Maps
  let incidents = Map.empty<Nat, Incident>();
  let resources = Map.empty<Nat, Resource>();
  let volunteers = Map.empty<Nat, Volunteer>();
  let reports = Map.empty<Nat, Report>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper Functions
  func generateId() : Nat {
    let id = nextId;
    nextId += 1;
    id;
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Incident Management
  public shared ({ caller }) func createIncident(name : Text, incType : IncidentType, severity : SeverityType, location : Text, description : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create incidents");
    };

    let id = generateId();
    let incident : Incident = {
      id;
      name;
      incidentType = incType;
      severity;
      location;
      status = #active;
      description;
      timestamp = Time.now();
    };
    incidents.add(id, incident);
    id;
  };

  // Public read access - no authentication required
  public query func getAllIncidents() : async [Incident] {
    incidents.values().toArray().sort(Incident.compareById);
  };

  // Public read access - no authentication required
  public query func getIncidentById(id : Nat) : async Incident {
    switch (incidents.get(id)) {
      case (null) { Runtime.trap("Incident not found") };
      case (?incident) { incident };
    };
  };

  public shared ({ caller }) func updateIncidentStatus(id : Nat, status : StatusType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update incidents");
    };

    switch (incidents.get(id)) {
      case (null) { Runtime.trap("Incident not found") };
      case (?incident) {
        let updated = { incident with status };
        incidents.add(id, updated);
      };
    };
  };

  // Resource Management
  public shared ({ caller }) func createResource(name : Text, category : ResourceCategory, quantity : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create resources");
    };

    let id = generateId();
    let resource : Resource = {
      id;
      name;
      category;
      quantity;
      status = #available;
      incidentId = null;
    };
    resources.add(id, resource);
    id;
  };

  // Public read access - no authentication required
  public query func getAllResources() : async [Resource] {
    resources.values().toArray();
  };

  public shared ({ caller }) func updateResourceStatus(id : Nat, status : ResourceStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update resources");
    };

    switch (resources.get(id)) {
      case (null) { Runtime.trap("Resource not found") };
      case (?resource) {
        let updated = { resource with status };
        resources.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func assignResourceToIncident(resourceId : Nat, incidentId : ?Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can assign resources");
    };

    switch (resources.get(resourceId)) {
      case (null) { Runtime.trap("Resource not found") };
      case (?resource) {
        let updated = { resource with incidentId };
        resources.add(resourceId, updated);
      };
    };
  };

  // Volunteer Management
  public shared ({ caller }) func registerVolunteer(name : Text, skills : [Text], contactInfo : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register as volunteers");
    };

    let id = generateId();
    let volunteer : Volunteer = {
      id;
      name;
      skills;
      contactInfo;
      status = #available;
      assignedIncident = null;
      principal = caller;
    };
    volunteers.add(id, volunteer);
    id;
  };

  public shared ({ caller }) func updateVolunteerStatus(id : Nat, status : VolunteerStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update volunteer status");
    };

    switch (volunteers.get(id)) {
      case (null) { Runtime.trap("Volunteer not found") };
      case (?volunteer) {
        let updated = { volunteer with status };
        volunteers.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func assignVolunteerToIncident(volunteerId : Nat, incidentId : ?Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can assign volunteers");
    };

    switch (volunteers.get(volunteerId)) {
      case (null) { Runtime.trap("Volunteer not found") };
      case (?volunteer) {
        let updated = { volunteer with assignedIncident = incidentId };
        volunteers.add(volunteerId, updated);
      };
    };
  };

  // Public read access - no authentication required
  public query func getAllVolunteers() : async [Volunteer] {
    volunteers.values().toArray();
  };

  // Report Management
  public shared ({ caller }) func submitReport(incidentId : ?Nat, title : Text, content : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit reports");
    };

    let id = generateId();
    let report : Report = {
      id;
      incidentId;
      title;
      content;
      submittedBy = caller;
      timestamp = Time.now();
    };
    reports.add(id, report);
    id;
  };

  // Public read access - no authentication required
  public query func getReports() : async [Report] {
    reports.values().toArray();
  };

  public query func getReportsByIncident(incidentId : Nat) : async [Report] {
    reports.values().toArray().filter(
      func(r : Report) : Bool {
        switch (r.incidentId) {
          case (?id) { id == incidentId };
          case (null) { false };
        };
      }
    );
  };

  // Dashboard - Public read access
  public query func getDashboardStats() : async DashboardStats {
    let activeIncidents = incidents.values().toArray().filter(
      func(x) { x.status == #active }
    ).size();
    let deployedPersonnel = volunteers.values().toArray().filter(
      func(x) { x.status == #deployed }
    ).size();
    let activeResources = resources.values().toArray().filter(
      func(x) { x.status != #depleted }
    ).size();
    let availableVolunteers = volunteers.values().toArray().filter(
      func(x) { x.status == #available }
    ).size();

    {
      activeIncidents;
      deployedPersonnel;
      activeResources;
      availableVolunteers;
    };
  };
};
