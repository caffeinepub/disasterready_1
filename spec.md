# DisasterReady

## Current State
New project. Empty backend and frontend scaffolding.

## Requested Changes (Diff)

### Add
- Role-based authentication (admin, responder, volunteer, public)
- Incident management: create, view, update incidents (name, type, severity, location, status, description)
- Resource tracking: track resources by category (water, medical, shelter, equipment) with quantity and status
- Volunteer management: register volunteers, assign them to incidents
- Incident reports: submit and view damage reports linked to incidents
- Dashboard with overview stats: active alerts, personnel deployed, active resources, volunteers ready
- Public incident list view (no login required)

### Modify
- None

### Remove
- None

## Implementation Plan
1. Backend: Incident CRUD (id, name, type, severity, location, status, description, timestamp)
2. Backend: Resource CRUD (id, category, name, quantity, status, incidentId optional)
3. Backend: Volunteer management (register, list, assign to incident)
4. Backend: Reports (submit report with text + incidentId, list reports)
5. Backend: Dashboard stats query
6. Frontend: Dark dashboard with nav (Dashboard, Incidents, Resources, Volunteers, Reports)
7. Frontend: Dashboard page with stats cards and incidents list
8. Frontend: Incidents page with list + create/edit form
9. Frontend: Resources page with status by category (bar chart)
10. Frontend: Volunteers page with registration and assignment
11. Frontend: Reports page with accordion list
12. Auth gating: admin/responder for write operations, public for reads
