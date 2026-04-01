# ACES+

## Project Description
ACES+ is a modern, real-time transportation management platform designed to replace and improve the current Augustana College Express Service (ACES). The system aims to eliminate inefficiencies caused by manual dispatching, lack of communication, and unpredictable wait times by introducing live tracking, automated workflows, and structured user roles.

The platform connects riders, drivers, dispatchers, and administrators in a single system, enabling seamless ride requests, real-time updates, and improved operational control. ACES+ focuses on making campus transportation more predictable, transparent, efficient, and safe.

Problem Statement

The current ACES system relies heavily on manual coordination:

Dispatchers estimate wait times without system assistance
Drivers are notified via walkie-talkies with no structured tracking
Riders receive little to no updates after requesting a ride
There is no direct communication between riders and drivers
No centralized system exists for monitoring rides or performance

This results in:

Uncertainty for riders
Inefficient driver allocation
Increased dispatcher workload
Poor user experience
Solution

ACES+ introduces a centralized application with real-time capabilities:

Map-based ride requests using Google Maps API
Automated ETA suggestions based on live data
Structured role-based system (Rider, Driver, Dispatcher, Admin)
Live ride status tracking and push notifications
In-app communication between users
Dispatcher dashboard with system-wide visibility
Ride scheduling and management tools
Core Features
1. Authentication & Access Control
Login restricted to Augustana College email accounts
Role-based access:
Rider (default for all students)
Driver (assigned by Admin)
Dispatcher
Master Admin (e.g., Public Safety)
2. Rider Experience
Select pickup and drop-off locations:
Predefined campus locations (residence halls, academic buildings)
Search or map pin selection
Request immediate or scheduled rides
View real-time ride status:
Request received
Driver assigned
On the way
Arrived
Ride in progress
Completed
Receive push notifications for all ride updates
Limited messaging with driver/dispatcher during active rides
Cancel ride with defined rules
3. Driver Interface
View and accept assigned rides
Access navigation via Google Maps integration
One-tap status updates:
On the way
Arrived
Ride started
Ride completed
Receive notifications for new assignments
Safety-focused UI:
Minimal interaction required
Reminder: “Do not use your phone while driving”
4. Dispatcher Dashboard (Core System)
Real-time view of:
Incoming ride requests
Active rides
Available drivers
Map visualization of drivers and riders
Assign rides to drivers
System-assisted ETA suggestions (based on distance, demand, and availability)
Override and adjust assignments if needed
Manage cancellations and no-shows
Handle communication with drivers and riders
5. Admin Controls
Approve and manage driver and dispatcher accounts
Configure campus locations (predefined pickup/drop-off points)
Monitor system activity and ride logs
Access analytics and performance metrics
Enforce safety and usage policies
6. Notifications System
Riders:
Ride request confirmed
Driver assigned
Driver arrival updates
Drivers:
New ride assignments
Updates from dispatcher
Dispatchers:
Unassigned ride alerts
Delays or issues
7. Ride Scheduling
Riders can request rides in advance (e.g., up to 24 hours)
Dispatcher approval required for scheduled rides
Scheduled rides prioritized and clearly labeled
8. Communication System
Controlled, in-app messaging:
Limited to active rides
Option for preset quick messages
All communications logged for safety and accountability
9. Safety & Accountability
Driver shift check-in/check-out system
Ride history and audit logs
Emergency reporting feature
Driver identification visible to riders (name/vehicle)
Admin monitoring of all system activity
10. Analytics & Reporting
Total rides per day/week
Average wait times
Peak demand hours
Popular pickup/drop-off locations
Driver utilization rates
Cancellation and no-show statistics
System Goals
Reduce wait time uncertainty
Improve communication across all roles
Optimize driver allocation and efficiency
Enhance rider trust and experience
Provide data-driven insights for campus operations
MVP Scope (Phase 1)

To ensure feasibility, the first version will include:

Authentication (Augustana email)
Rider ride request system
Dispatcher dashboard (basic assignment + status updates)
Driver interface (accept ride + status updates)
Real-time ride status tracking
Push notifications
Future Enhancements
Fully automated ride matching and prioritization
Advanced ETA prediction using historical data
Ride ratings and feedback system
Heatmaps for demand visualization
Accessibility prioritization features
Reduced dependency on walkie-talkies
Tech Stack (Suggested)
Frontend: React / React Native (for mobile compatibility)
Backend: Node.js (Express)
Database: MongoDB or PostgreSQL
Maps & Routing: Google Maps API
Authentication: OAuth (Google / school email integration)
Real-time updates: WebSockets (Socket.io)
Summary

ACES+ transforms a manual, communication-limited system into a real-time, data-driven transportation platform tailored for campus use. By integrating mapping, notifications, role-based workflows, and centralized control, the system significantly improves efficiency, safety, and user experience for all stakeholders.

## Product Requirements Document
PRODUCT REQUIREMENTS DOCUMENT (PRD)
PROJECT: ACES+ (Augustana College Express Service Plus)
VERSION: 1.0
DATE: October 26, 2023
AUTHOR: [Your Name/Team]

1. INTRODUCTION
1.1. Purpose
This Product Requirements Document (PRD) defines the requirements, goals, features, and specifications for ACES+, a modern, real-time transportation management platform intended to replace the current manual Augustana College Express Service (ACES). ACES+ aims to introduce predictability, transparency, and efficiency to campus transit operations through structured roles, live tracking, and automated workflows.

1.2. Goals and Objectives
	- Reduce rider uncertainty regarding wait times and driver location.
	- Decrease the manual workload for dispatchers.
	- Optimize driver utilization through structured allocation.
	- Improve overall communication between riders, drivers, and dispatchers.
	- Establish a centralized platform for ride monitoring, data logging, and performance reporting.

1.3. Scope (MVP - Phase 1)
The Minimum Viable Product (MVP) will focus on establishing the core real-time communication and assignment pipeline:
	- Role-based authentication (Rider, Driver, Dispatcher, Admin).
	- Map-based ride request submission by riders.
	- Dispatcher manual assignment of rides to drivers.
	- Real-time status updates and tracking visibility for riders.
	- Essential push notifications for critical status changes.

2. PROBLEM STATEMENT AND SOLUTION
2.1. Current Pain Points
	- Manual dispatching leads to inaccurate ETA estimates.
	- Lack of structured driver notification (reliance on walkie-talkies).
	- Riders receive minimal feedback after requesting a ride.
	- No direct rider-driver communication channel.
	- Absence of centralized ride monitoring and audit trails.

2.2. Proposed Solution
ACES+ will deploy a centralized, map-based application utilizing Google Maps API to facilitate:
	- Automated suggestion engine (MVP: nearest driver only).
	- Structured role management.
	- Instantaneous, real-time updates via push notifications and live mapping.
	- In-app communication limited to active rides.

3. USER ROLES AND ACCESS CONTROL
3.1. Authentication
	- All users must authenticate using their official Augustana College email accounts via OAuth integration.

3.2. Defined Roles and Permissions
	- Rider (Default for all students): Request rides, track status, communicate during active rides.
	- Driver (Admin assigned): Receive assignments, update ride status, view navigation.
	- Dispatcher (Admin assigned): View incoming requests, manually assign rides, manage active rides, handle communications.
	- Master Admin (e.g., Public Safety): Full system configuration, user management, monitoring, analytics access, emergency resolution.

4. CORE FEATURES AND REQUIREMENTS (MVP)

4.1. Authentication & Access Control
	- R1.1: System must enforce login via Augustana College credentials.
	- R1.2: Role mapping must be immediate upon successful login.

4.2. Rider Experience
	- R2.1: Riders must select pickup/drop-off locations from a manually configured list of Augustana College points of interest (POI).
	- R2.2: Riders must be able to request immediate rides.
	- R2.3: Riders must receive instant confirmation upon request submission (addressing critical pain point 1: Ride Confirmation Visibility).
	- R2.4: Riders must view a system-generated ETA immediately after request confirmation (addressing critical pain point 2: Wait Time Transparency).
	- R2.5: Riders must view live ride status updates: Request Received, Driver Assigned, On the Way, Arrived, Ride in Progress, Completed (addressing critical pain point 3: Driver Status Tracking).
	- R2.6: Riders must receive push notifications for all status transitions.
	- R2.7: Riders must see the assigned driver's name and vehicle identification.
	- R2.8: Riders must be able to cancel rides only while the ride status is \"Request Received\" or \"Driver Assigned.\"

4.3. Driver Interface
	- R3.1: Drivers must see pending ride notifications requiring action (acceptance).
	- R3.2: Drivers must accept/reject ride assignments offered by the Dispatcher.
	- R3.3: Upon acceptance, the Driver UI must clearly display the route and navigation integration (Google Maps Directions API).
	- R3.4: Driver workflow must be strictly sequential via one-tap status changes: On the Way → Arrived → Ride Started → Completed/No-Show.
	- R3.5: When the driver marks \"Arrived,\" a 5-minute mandatory wait timer must automatically commence.
	- R3.6: Riders must receive push notifications at the 3-minute and 1-minute remaining marks of the driver wait timer.
	- R3.7: Drivers must have the option to mark a ride as \"No-Show\" after the timer expires.
	- R3.8: The interface must prioritize safety by minimizing required interaction during driving.

4.4. Dispatcher Dashboard (Control Center)
	- R4.1: The dashboard must provide a real-time map visualization showing all active drivers (current location) and unassigned/active rides.
	- R4.2: Incoming ride requests must be clearly prioritized and highlighted.
	- R4.3: For any unassigned ride, the system must suggest the nearest available driver based on current location (Simple Recommendation Engine).
	- R4.4: The Dispatcher must have full manual control to override suggestions, assign any driver to any ride, or reassign rides.
	- R4.5: Dispatchers must be able to view the real-time status log for all active rides.
	- R4.6: Dispatchers must be able to manage cancellations and log \"No-Show\" outcomes if required to confirm a driver's action.

4.5. Admin Controls
	- R5.1: Master Admin must be able to approve newly registered Drivers and Dispatchers.
	- R5.2: Master Admin must be able to configure and edit the static list of campus Pickup/Drop-off POIs (initial data entry).
	- R5.3: Admin must have access to view comprehensive ride logs (see Section 6).

4.6. Notifications System
	- R6.1: All critical state changes (Assignment, Arrival, Start, Completion, Emergency) must trigger a push notification to relevant parties within 1-3 seconds (realtime\_performance\_metrics).

4.7. Communication System
	- R7.1: In-app messaging must be available only once a ride is in the \"Driver Assigned\" status or later.
	- R7.2: Messaging must be logged with sender, recipient, timestamp, and ride ID for accountability (communication\_logging\_policy).
	- R7.3: The system should support preset quick reply messages in addition to free text.

4.8. Safety & Accountability
	- R8.1: Drivers must perform a manual shift check-in, providing shift start time and vehicle ID (driver\_shift\_management\_detail).
	- R8.2: Drivers must perform a manual shift check-out to log total shift duration.
	- R8.3: An Emergency Reporting feature must be available to both Riders and Drivers.
	- R8.4: On emergency trigger, the system must capture and transmit current GPS, active ride details, and timestamp to Dispatcher and Master Admin.
	- R8.5: Upon emergency trigger, the active ride status must be locked until manually resolved by Admin/Dispatcher (emergency\_reporting\_protocol).

5. ADVANCED AND FUTURE FEATURES (Out of MVP Scope)
	- F9.1: Ride Scheduling: Riders can request rides up to 24 hours in advance. Dispatchers must manually approve or reject (scheduling\_approval\_workflow).
	- F9.2: Ratings and Feedback System for all parties post-ride completion.
	- F9.3: Automated ride matching prioritizing high-demand areas or known travel patterns.
	- F9.4: Heatmaps and advanced demand visualization for Administration.
	- F9.5: Full adherence to Augustana College branding standards (design\_aesthetic\_alignment).

6. DATA AND REPORTING
6.1. Location Data (MVP)
	- L6.1: POIs will be manually defined by the Admin initially using building names as placeholders (location\_data\_source).
	- L6.2: All location inputs will support the capture of GPS coordinates, although precision is not required for MVP data entry.

6.2. Ride Logging and Analytics (MVP)
	- L6.3: Every ride must generate a detailed log containing: Request Time, Assignment Time, Driver Arrival Time, Ride Start Time, Completion Time, Driver ID, Rider ID, Pickup/Drop-off points, and Final Outcome (Completed/No-Show).
	- L6.4: Basic reporting on the Dispatcher/Admin dashboard will display total rides, current active rides, and driver availability.
	- L6.5: CSV export capabilities for raw ride logs will be available for the Master Admin (admin\_reporting\_detail).

7. TECHNICAL SPECIFICATIONS
7.1. Real-Time Requirements
	- T7.1: System performance must ensure status updates propagate across all connected clients (Rider/Dispatcher) within 3 seconds (realtime\_performance\_metrics). WebSockets are the required technology.

7.2. Mapping and Routing
	- T7.2: Google Maps JavaScript API for map rendering.
	- T7.3: Google Geocoding API for converting addresses/POIs to coordinates.
	- T7.4: Google Directions API for route calculation and distance estimation used for initial ETA suggestions.
	- T7.5: Budget constraint: Must operate within the Google Maps Free Tier ($200 monthly credit) (google\_maps\_api\_constraints).

7.3. Suggested Tech Stack
	- Frontend: React / React Native
	- Backend: Node.js (Express)
	- Database: PostgreSQL or MongoDB
	- Real-Time Layer: Socket.io

8. DESIGN AND AESTHETICS
	- D8.1: The application design must be clean, modern, and utilize a minimalist structure to promote ease of use.
	- D8.2: Color palette should generally reflect Augustana College aesthetics (e.g., navy/dark blue and gold accents) to maintain familiarity, though strict official branding is not required for MVP (design\_aesthetic\_alignment).

## Technology Stack
# ACES+ Technology Stack Documentation

## 1. Introduction

This document outlines the recommended technology stack for the ACES+ real-time transportation management platform. The chosen stack prioritizes rapid development, real-time performance, scalability for future growth, and maintainability, specifically tailored to handle live location tracking and rapid communication requirements.

## 2. Core Architecture Overview

ACES+ will employ a modern three-tier architecture: a responsive client application (Mobile/Web Hybrid), a robust RESTful API backend powered by Node.js, and a flexible document database. Real-time communication will be handled via dedicated WebSocket connections.

## 3. Frontend Technologies (Client Applications)

The frontend requires a single codebase capable of serving both Rider and Driver applications efficiently, with an administrative/dispatcher dashboard likely functioning as a web application.

| Component | Technology | Justification |
| :--- | :--- | :--- |
| **Mobile & Web App Framework** | **React Native** | Allows for a unified codebase targeting both iOS/Android (Rider/Driver apps) while offering near-native performance. It supports hot-reloading for faster iteration during development. |
| **Web Dashboard (Dispatcher/Admin)** | **React (with dedicated Web Components)** | Provides the necessary structure for complex, data-intensive dashboards (map visualization, tables, controls). Reusing React knowledge from React Native streamlines full-stack team efficiency. |
| **Styling & UI Library** | **Tailwind CSS (or similar utility-first framework)** | Enables rapid prototyping and ensures a clean, modern, and responsive design aesthetic aligned with the requested modern, minimal look, incorporating the necessary dark blue/gold accents. |
| **State Management** | **Redux Toolkit / Zustand** | Necessary for managing complex, global state, especially concerning active ride statuses, user authentication, and real-time data synchronization across views. |

## 4. Backend Technologies (Server & API)

The backend must handle high concurrency, data persistence, and critical real-time message passing.

| Component | Technology | Justification |
| :--- | :--- | :--- |
| **Application Server / API** | **Node.js with Express.js** | Excellent for I/O-bound operations (handling many simultaneous connections for tracking and notifications). Its asynchronous nature pairs perfectly with WebSockets and provides a unified JavaScript ecosystem across the stack. |
| **Real-Time Communication** | **Socket.io (built on WebSockets)** | Provides reliable, low-latency, bi-directional communication crucial for instant ride status updates (1-3 second target) and in-app messaging, ensuring compliance with real-time performance metrics. |
| **Authentication** | **JWT (JSON Web Tokens) combined with OAuth 2.0** | JWTs will manage session state for API requests. OAuth 2.0 will be specifically configured to integrate with Augustana College's email system for secure login and role validation based on the associated email domain. |
| **Data Validation** | **Joi or Zod** | Essential for ensuring all incoming requests (rides, status updates, messages) conform to expected schemas before hitting the database or business logic layers. |
| **Logging & Monitoring** | **Winston** | Standard Node.js logger to capture detailed event logs, especially critical for ride lifecycle, communication logs, and permanent storage of emergency events. |

## 5. Database & Data Management

The data requirements involve complex relationships (users, rides, locations) but benefit greatly from rapid schema changes characteristic of modern fleet management systems.

| Component | Technology | Justification |
| :--- | :--- | :--- |
| **Primary Database** | **PostgreSQL** | Chosen over MongoDB for its superior support for transactional integrity, complex geographical queries (if future GIS capabilities are added), and structured reporting needs (e.g., logging structured ride events, audit trails). It offers the reliability required for operational data. |
| **Caching Layer (Future)** | **Redis** | Recommended for caching frequently accessed, non-critical data, such as frequently requested campus locations or driver availability status, to reduce latency on read operations. |
| **ORM/Query Builder** | **Knex.js or Sequelize** | To abstract direct SQL and provide structured, safer database interaction from the Node.js environment. |

## 6. External Services & APIs

Core functionality relies heavily on external mapping services.

| Component | Technology | Justification |
| :--- | :--- | :--- |
| **Mapping & Geolocation** | **Google Maps Platform** | Essential for: Maps JavaScript API (display), Geocoding API (address resolution for manual inputs), Directions API (routing and basic initial ETA calculations). This is sufficient for the stated $200/month credit allowance. |
| **Push Notifications** | **Firebase Cloud Messaging (FCM)** | Industry standard for reliable cross-platform (iOS/Android) push notifications required for ride status updates, driver assignments, and emergency alerts. |

## 7. Development & Operational Tools

| Component | Technology | Justification |
| :--- | :--- | :--- |
| **Version Control** | **Git & GitHub/GitLab** | Standardized version control essential for collaborative portfolio development. |
| **API Documentation** | **Swagger/OpenAPI** | To formally document all REST endpoints for the Dispatcher/Admin web portal and any future internal service integration. |
| **Testing Frameworks** | **Jest (Unit/Integration Testing)** | Necessary for testing core business logic, particularly driver workflow state transitions and authentication flows. |
| **Containerization (Future Deployment)** | **Docker** | While not mandatory for the initial portfolio build, the stack is highly compatible with Docker, simplifying future deployment to cloud services (AWS/Azure/Google Cloud). |

## 8. Data Handling Summary (MVP Scope)

| Data Type | Storage Method | Notes |
| :--- | :--- | :--- |
| User Accounts & Roles | PostgreSQL (Users Table) | Stores credentials, role assignments (Rider, Driver, Dispatcher, Admin). |
| Ride Lifecycle Data | PostgreSQL (Rides Table) | Stores all structured events: request time, assignment time, driver arrival, completion time, wait durations, and outcomes (Completed, No-Show). |
| Communication Logs | PostgreSQL (Messages Table) | Logs all in-app communications between users during active rides (Sender, Receiver, Content, Timestamp, Ride ID) for basic accountability. |
| Location Data | PostgreSQL (Locations Table) | Stores predefined campus locations (Name, Lat/Lng). Initial data will be manually input by the Admin. |
| Emergency Events | PostgreSQL (Emergencies Table) | Dedicated, immutable log capturing location and context upon button press, flagged for immediate Admin review. |
| Reporting Data | PostgreSQL Aggregations | Basic reports (ride counts, averages) will be generated directly via SQL queries on the structured ride logs. CSV export capability will be implemented as a utility function querying these tables. |

## Project Structure
ACES+ Project Structure Document

1. Overview of Project Structure

The ACES+ project utilizes a modern, modular structure designed for scalability and maintainability, leveraging a typical full-stack application architecture. The structure separates the frontend (client applications), backend (API services and core logic), and shared components (types, configurations).

2. Root Directory Structure

```
aces-plus/
├── .github/                # CI/CD configurations, issue templates, workflows
├── docs/                   # Project documentation, design docs, architectural diagrams
├── packages/               # Monorepo root for individual services/apps
│   ├── api/                # Backend API services (Node.js/Express)
│   ├── apps/               # Frontend applications (React/React Native)
│   ├── types/              # Shared TypeScript types and interfaces
│   └── shared/             # Common libraries, utilities, configuration
├── scripts/                # Project-specific build, deployment, or setup scripts
└── README.md               # Top-level project description and setup instructions
```

3. Detailed Directory Breakdown

3.1. .github/

Contains configuration files for GitHub Actions (CI/CD).
- `workflows/`: Definition of automated workflows (e.g., build, test, linting).

3.2. docs/

This directory houses all documentation, including this Project Structure Document.
- `projectStructure.md`: The current document (or an equivalent markdown file).
- `architecture/`: Diagrams illustrating system architecture, data flow, and component interactions.
- `api-specs/`: API documentation (e.g., OpenAPI/Swagger definitions, if applicable).

3.3. packages/ (Monorepo Root)

This directory is central to the development, containing distinct packages for the backend and frontend applications.

3.3.1. packages/api/ (Backend)

The core backend service written in Node.js/Express. This handles business logic, database interactions, and real-time communication.

```
packages/api/
├── src/
│   ├── config/             # Environment variables, configuration loading
│   ├── controllers/        # Request handling logic
│   ├── db/                 # Database connection management and models (Mongoose/Sequelize)
│   ├── middleware/         # Authentication, authorization, logging middleware
│   ├── routes/             # API endpoint definitions (e.g., /users, /rides, /auth)
│   ├── services/           # Core business logic (e.g., RideMatcherService, NotificationService)
│   ├── sockets/            # WebSocket server setup (Socket.io implementation)
│   └── index.ts            # Entry point for the server
├── package.json
└── tsconfig.json
```

*Key Components:*
- `db/models/`: Defines schemas for User, RideRequest, DriverStatus, LocationPoint, CommunicationLog, etc.
- `sockets/`: Manages real-time connections and broadcasting events (e.g., "RIDE_UPDATED", "DRIVER_LOCATION_UPDATE").

3.3.2. packages/apps/

Contains the various frontend applications. For ACES+, we anticipate at least two main apps: Rider/Driver mobile application and the Dispatcher/Admin web dashboard.

```
packages/apps/
├── rider-driver-app/       # React Native application (Rider & Driver Interfaces)
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── screens/        # Top-level views (Login, RideRequest, TrackingMap, DriverView)
│   │   ├── hooks/          # Custom hooks for state management and API interaction
│   │   ├── navigation/     # React Navigation setup
│   │   ├── services/       # API client setup
│   │   └── App.tsx
│   ├── package.json
│   └── tsconfig.json
│
├── dispatcher-dashboard/   # React Web application (Dispatcher & Admin Interface)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/          # Dashboard views, Admin settings, Ride monitoring
│   │   ├── contexts/       # Global state management (e.g., for real-time map updates)
│   │   ├── api/
│   │   └── index.tsx
│   ├── package.json
│   └── tsconfig.json
```

3.3.3. packages/types/

Central repository for TypeScript interfaces and types shared between the frontend and backend, ensuring type safety across the stack.

```
packages/types/
├── src/
│   ├── User.ts             # Defines User and Role types
│   ├── Ride.ts             # Defines RideRequest structure, Status enumerations
│   ├── Location.ts         # Defines GPS coordinate structure
│   ├── Notification.ts
│   └── API.ts              # Shared API response/request structures
├── package.json
└── tsconfig.json
```

3.3.4. packages/shared/

Contains utilities that don't fall into types or specific applications, such as utility functions or standard constants.

```
packages/shared/
├── src/
│   ├── constants/          # Static values (e.g., Role IDs, Default Map Settings)
│   ├── utils/              # Generic helper functions (e.g., Date formatting, distance calculation helpers)
├── package.json
```

4. Data Model Structure (High-Level)

While specific database schemas reside in `packages/api/src/db/models/`, the core entities guiding the project structure are:

- **User**: Stores credentials, role (Rider, Driver, Dispatcher, Admin), and basic profile info. Linked to Augustana email via OAuth.
- **Location**: Stores predefined campus pickup/drop-off points (Name, Address, Coordinates). Managed via Admin interface.
- **RideRequest**: The central transaction object. Links User, Driver (nullable initially), Pickup/Dropoff Locations, Timestamp, Status (ENUM), and ETA.
- **CommunicationLog**: Stores all in-app messages related to a specific `RideRequest` (Sender ID, Message Content, Timestamp).
- **DriverShift**: Logs driver check-in/check-out times, associated vehicle, and shift duration (for reporting).
- **EmergencyLog**: High-priority log capturing trigger details upon use of the emergency button.

5. Real-Time Workflow Structure

The structure supports the required real-time performance (1-3 second updates) via the dedicated socket server:

1.  **Backend API (`packages/api/`)**: Exposes REST endpoints for user management, ride creation, and administrative tasks.
2.  **WebSockets Server (`packages/api/src/sockets/`)**: Runs alongside the API server, managing persistent connections.
3.  **Event Broadcasting**:
    *   When a Dispatcher assigns a ride, the API updates the database and then broadcasts a `RIDE_ASSIGNED` event specifically to the target Driver's socket connection.
    *   When a Driver taps "On the Way", the API updates the status and broadcasts a `RIDE_STATUS_UPDATE` event to the associated Rider's socket connection and the Dispatcher's active map view.

6. MVP Scope Focus Areas in Structure

The following directories are critical for delivering the MVP features outlined:

- **`packages/api/src/controllers/RidesController.ts`**: Handles initial ride request creation (ensuring immediate confirmation visibility).
- **`packages/api/src/services/ETAService.ts`**: Implements the initial, simple nearest-driver calculation for Dispatcher suggestions.
- **`packages/api/src/sockets/`**: Essential for meeting the real-time status tracking requirements for riders.
- **`packages/apps/rider-driver-app/src/screens/TrackingMap.tsx`**: Responsible for displaying the live status updates and the driver's location pin as required by rider prioritization.
- **`packages/apps/dispatcher-dashboard/src/pages/DispatcherView.tsx`**: Contains the map and assignment controls for Dispatchers.

## Database Schema Design
DOCUMENT_TYPE: schemaDesign
PROJECT: ACES+ Transportation Management Platform
VERSION: 1.0
DATE: 2024-05-20

---
DATABASE SCHEMA DESIGN (MVP SCOPE)
---

This section details the proposed data models, relationships, and structure required for the ACES+ MVP. The design prioritizes capturing core user interactions, ride lifecycle events, and administrative configuration data.

### 1. User Management and Authentication

**Table: Users**
Stores all system users (Riders, Drivers, Dispatchers, Admins).

| Field Name | Data Type | Constraints / Description | Notes |
| :--- | :--- | :--- | :--- |
| user_id | UUID | Primary Key | System-generated unique identifier. |
| email | String | Unique, Not Null | Augustana College email address. Used for OAuth verification. |
| first_name | String | Not Null | |
| last_name | String | Not Null | |
| role | Enum (Rider, Driver, Dispatcher, Admin, MasterAdmin) | Not Null, Default: 'Rider' | Defines access level. |
| is_active | Boolean | Not Null, Default: TRUE | Account status (e.g., disabled by Admin). |
| created_at | Timestamp | Not Null | |
| updated_at | Timestamp | Not Null | |

**Table: Drivers**
Stores information specific to active drivers, linked to the Users table.

| Field Name | Data Type | Constraints / Description | Notes |
| :--- | :--- | :--- | :--- |
| driver_id | UUID | Primary Key | Foreign Key to Users (user_id where role='Driver'). |
| vehicle_identifier | String | Unique, Nullable | License plate or vehicle code. |
| is_on_shift | Boolean | Not Null, Default: FALSE | Tracks current operational status. |
| shift_start_time | Timestamp | Nullable | When the driver checked in. |
| shift_end_time | Timestamp | Nullable | When the driver checked out. |
| current_ride_id | UUID | Nullable, Unique | Links to the actively assigned Ride, if any. |

### 2. Location Management

**Table: CampusLocations**
Stores predefined pickup/drop-off points managed by Admins.

| Field Name | Data Type | Constraints / Description | Notes |
| :--- | :--- | :--- | :--- |
| location_id | UUID | Primary Key | |
| location_name | String | Not Null, Unique | E.g., "Founders Hall," "Library East Entrance." |
| latitude | Decimal (10, 8) | Not Null | GPS Coordinate. |
| longitude | Decimal (11, 8) | Not Null | GPS Coordinate. |
| is_active | Boolean | Default: TRUE | Can be disabled by Admin. |

### 3. Ride Management

**Table: Rides**
The central transaction table for every transportation request.

| Field Name | Data Type | Constraints / Description | Notes |
| :--- | :--- | :--- | :--- |
| ride_id | UUID | Primary Key | |
| rider_id | UUID | Foreign Key to Users (user_id) | The requesting user. |
| driver_id | UUID | Foreign Key to Drivers (driver_id), Nullable | Assigned driver. |
| pickup_location_id | UUID | Foreign Key to CampusLocations, Nullable | If matching a predefined location. |
| pickup_address_text | String | Nullable | For custom map pin/non-predefined locations. |
| pickup_latitude | Decimal (10, 8) | Not Null | Actual pickup coordinates. |
| pickup_longitude | Decimal (11, 8) | Not Null | Actual pickup coordinates. |
| dropoff_location_id | UUID | Foreign Key to CampusLocations, Nullable | If matching a predefined location. |
| dropoff_address_text | String | Nullable | For custom map pin/non-predefined locations. |
| dropoff_latitude | Decimal (10, 8) | Not Null | Actual dropoff coordinates. |
| dropoff_longitude | Decimal (11, 8) | Not Null | Actual dropoff coordinates. |
| requested_at | Timestamp | Not Null | Time rider submitted the request. |
| scheduled_time | Timestamp | Nullable | If the ride was scheduled in advance. |
| ride_status | Enum (...) | Not Null | Values: REQUESTED, ASSIGNED, ON_WAY, ARRIVED, STARTED, COMPLETED, CANCELLED, NO_SHOW. |
| estimated_wait_time_ms | Integer | Nullable | Initial ETA provided to rider upon request (in milliseconds). |
| assignment_time | Timestamp | Nullable | When a driver accepted/was assigned. |
| driver_arrival_time | Timestamp | Nullable | When driver marked status 'Arrived'. |
| ride_start_time | Timestamp | Nullable | When driver marked status 'Ride Started'. |
| ride_completion_time | Timestamp | Nullable | When driver marked status 'Completed'. |
| wait_timer_start | Timestamp | Nullable | Start time for the 5-minute rider wait timer upon driver arrival. |
| wait_duration_ms | Integer | Nullable | How long the rider waited before the ride started or was marked No-Show. |
| outcome_by | Enum (Rider, Driver, Dispatcher) | Nullable | Who officially ended the ride/declared No-Show. |
| cancellation_reason | String | Nullable | Details if status is CANCELLED or NO_SHOW. |

### 4. Communication and System Events

**Table: RideLogs (Communication & Safety)**
Captures all critical, auditable events related to a ride, including messages.

| Field Name | Data Type | Constraints / Description | Notes |
| :--- | :--- | :--- | :--- |
| log_id | UUID | Primary Key | |
| ride_id | UUID | Foreign Key to Rides | |
| actor_id | UUID | Foreign Key to Users | Who initiated the action (or null if system generated). |
| actor_role | Enum (...) | Not Null | Role of the actor (Rider, Driver, Dispatcher, System). |
| event_type | Enum (...) | Not Null | Status Change, Message, Emergency Alert, System Update. |
| message_content | String | Nullable | The actual message text, if applicable. |
| is_emergency | Boolean | Default: FALSE | Flag for Emergency Button activation. |
| logged_at | Timestamp | Not Null | Time the event occurred/was recorded. |

### 5. Driver Shift Management

**Table: DriverShifts**
Tracks driver availability periods based on manual check-in/out.

| Field Name | Data Type | Constraints / Description | Notes |
| :--- | :--- | :--- | :--- |
| shift_id | UUID | Primary Key | |
| driver_id | UUID | Foreign Key to Drivers | |
| check_in_time | Timestamp | Not Null | |
| check_out_time | Timestamp | Nullable | |
| total_duration_sec | Integer | Nullable | Calculated duration of the shift. |
| rides_completed | Integer | Default: 0 | Count of completed rides during this shift (calculated or aggregated). |

### Entity Relationship Diagram (Conceptual Summary)

1.  **Users** $\leftrightarrow$ **Drivers** (One-to-One on Driver ID, representing Driver-specific attributes).
2.  **Users** (Rider) $ightarrow$ **Rides** (One-to-Many: One Rider requests Many Rides).
3.  **Drivers** $ightarrow$ **Rides** (One-to-Many: One Driver handles Many Rides over time, but only one active `current_ride_id`).
4.  **Rides** $\leftrightarrow$ **CampusLocations** (Many-to-One for Pickup/Dropoff if predefined).
5.  **Rides** $ightarrow$ **RideLogs** (One-to-Many: Tracking status changes and communications for a specific Ride).
6.  **Drivers** $ightarrow$ **DriverShifts** (One-to-Many: Tracking sequential shifts for a Driver).

### Data Flow & MVP Constraint Mapping

*   **Rider Wait Transparency:** Solved by logging `requested_at`, calculating initial `estimated_wait_time_ms`, and using the `ride_status` transitions (ASSIGNED, ON\_WAY, ARRIVED).
*   **Driver Workflow:** Enforced via the strict transitions in the `ride_status` field in the **Rides** table and driver interaction APIs which only permit the next valid status transition.
*   **Communication Logging:** Handled completely within the **RideLogs** table, linking all messages (`Message` event\_type) directly to the active `ride_id`.
*   **Emergency Reporting:** Triggered by setting `is_emergency = TRUE` in **RideLogs**, linking to the active ride, and notifying Admins/Master Admins based on the `ride_id` context.

## User Flow
USERFLOW DOCUMENT: ACES+ TRANSPORTATION MANAGEMENT PLATFORM (MVP SCOPE)

VERSION: 1.0
DATE: 2023-10-27
DOCUMENT OWNER: Project Team

1. INTRODUCTION
This document outlines the detailed user flows, wireframe descriptions, and interaction patterns for the ACES+ Minimum Viable Product (MVP). The MVP focuses on establishing core real-time ride request, assignment, tracking, and notification capabilities across the Rider, Driver, and Dispatcher roles, adhering to the mandated step-by-step workflows.

2. USER ROLES AND ACCESS
ACES+ utilizes four distinct roles, with MVP scope focusing on Rider, Driver, and Dispatcher interactions.

2.1. Authentication Flow (All Roles)
1. User attempts to access ACES+ web/mobile application.
2. System redirects to an Augustana College SSO/OAuth login screen.
3. User authenticates using Augustana College email credentials.
4. System validates credentials and retrieves user role information from the backend (default role is Rider unless explicitly assigned otherwise by Admin).
5. User is redirected to the appropriate role-specific landing page (Rider App, Driver App, or Dispatcher Web Dashboard).

3. RIDER USER FLOWS (MVP)

3.1. Flow 1: Immediate Ride Request and Tracking

Step | Action | System Response/Wireframe Description | Key Interaction Patterns
--- | --- | --- | ---
1. Access | Rider opens the ACES+ Mobile App. | Displays Map View centered on the user's current location (if permitted) or default campus location. Requires login. | Mobile App Launch
2. Location Input | Rider taps the "Request Ride" button or Map Pin. | Presents location input fields: Pickup and Dropoff. Location selector defaults to predefined campus locations (Admin configured). | Map Interaction/Predefined List
3. Location Selection | Rider selects predefined locations or uses the search bar (integrating Google Maps search). | Map updates to show pins for selected locations. System validates that both locations are valid campus points. | Input Validation
4. Review & Submit | Rider reviews selected locations and confirms the request. | System calculates and displays an initial ETA based on nearest available resources (system suggestion). Rider taps "Submit Request." | Confirmation Screen (Crucial for MVP - must show instant confirmation)
5. Confirmation | System confirms receipt of the ride request. | Displays a persistent "Request Sent" screen showing current status: "Request Received." Initial ETA is locked until assignment. **(Addresses Rider Pain Point 1)** | Instant Feedback
6. Assignment | Dispatcher assigns the ride, or automated matching occurs. | **Push Notification 1:** "Your ride has been assigned to [Driver Name]." Map updates to show the assigned driver's icon moving toward the pickup location. Status changes to "Driver Assigned." **(Addresses Rider Pain Point 3)**
7. Tracking | Rider monitors the map. | Real-time location update of the assigned driver. Status updates to "On the Way." ETA updates dynamically. **(Addresses Rider Pain Point 2)**
8. Arrival | Driver marks status as "Arrived" (see Driver Flow 4.1). | **Push Notification 2:** "Your driver has arrived at [Pickup Location]." Status changes to "Arrived." **(Addresses Rider Pain Point 3)**
9. Ride In Progress | Rider enters the vehicle. Driver marks "Ride Started." | Status changes to "Ride In Progress." In-app communication is now enabled (limited scope).
10. Completion | Driver marks "Ride Completed." | Ride summary screen displayed (minimal: confirmation of route). Status changes to "Completed." Ride logged in history.

3.2. Flow 2: Communication During Active Ride
1. Rider navigates to the active ride screen (Status must be "On the Way," "Arrived," or "In Progress").
2. Rider taps the "Message Driver" icon.
3. Messaging interface opens, pre-set with quick replies or a text input field.
4. Rider sends a message (e.g., "Running 1 minute late").
5. Message is delivered instantly to the Driver App via WebSockets. All messages are logged (for portfolio audit).

3.3. Flow 3: Ride Cancellation
1. Rider navigates to the active ride status screen.
2. Rider taps "Cancel Ride."
3. System displays a confirmation modal: "Are you sure? Cancellations may incur penalties after driver arrival."
4. Rider confirms cancellation.
5. System immediately notifies the Driver and Dispatcher. Status reverts to available for the driver.

4. DRIVER USER FLOWS (MVP)

4.1. Flow 4: Shift Management and Ride Acceptance

Step | Action | System Response/Wireframe Description | Key Interaction Patterns
--- | --- | --- | ---
1. Check-In | Driver opens the ACES+ Driver Mobile App. | Prompts for vehicle ID and shift start confirmation. Driver taps "Start Shift." | Manual Shift Logging
2. Availability | System displays map showing driver's current location and availability status (Green Dot).
3. New Assignment | A new ride request is assigned by Dispatch or auto-matched. | **Loud Audible Alert + Push Notification:** "New Ride Request: Pickup [Location A] to [Location B]." Screen displays a 30-second countdown timer for acceptance. **(Safety UI Constraint: Minimal interaction required)**
4. Acceptance | Driver taps "Accept Ride." | Countdown stops. System sends confirmation to Rider/Dispatcher. Driver interface immediately presents navigation prompts. Status updates to "Driver Assigned."
5. Navigation | Driver uses integrated Google Maps navigation to Location A. | Map view focuses on route guidance.
6. Arrival | Driver arrives at Location A and taps "Arrived." | **Driver Workflow Constraint:** System automatically starts a 5-minute wait timer visible only to the driver and dispatcher. Status changes to "Arrived." (Rider receives "Arrived" notification).
7. Waiting | Driver waits for the Rider. (If Rider is late, reminders are pushed to Rider.)
8. Start Ride | Rider enters vehicle. Driver taps "Start Ride." | Status changes to "Ride In Progress." Wait timer stops.
9. Completion | Driver arrives at Location B and taps "Complete Ride." | Status changes to "Completed." System logs final time stamps. Driver is immediately ready for the next assignment or returns to available status.

4.2. Flow 5: Handling No-Show
1. If the 5-minute wait timer expires (Step 6 above).
2. Driver taps "Mark No-Show."
3. System logs the No-Show outcome for the ride. Driver is prompted to return to available status (or wait for Dispatch confirmation).

5. DISPATCHER USER FLOWS (MVP)

5.1. Flow 6: Real-Time Monitoring and Ride Assignment

Step | Action | System Response/Wireframe Description | Key Interaction Patterns
--- | --- | --- | ---
1. Dashboard Load | Dispatcher logs into the Web Portal. | Loads the primary Dispatch Dashboard: Split view showing a large interactive map and a sidebar list of current activities.
2. Monitoring View | Map displays: Active Drivers (Icons), Incoming Requests (Pulsing Icons), and Active Rides (Route lines). Sidebar shows Ride Queue (new requests).
3. New Request Alert | A new ride appears in the Ride Queue. | Ride appears with requested times, pickup/dropoff points. System suggests the nearest available driver (Dispatcher Automation Threshold: Simple suggestion only).
4. Manual Assignment | Dispatcher reviews the suggestion, selects an available driver from the sidebar list, and taps "Assign." | Dispatcher can click the system-suggested driver or select another driver. ETA calculation based on selected driver is displayed.
5. Confirmation/Override | Dispatcher confirms the assignment. | Ride moves from Queue to Active Rides list. Rider/Driver receive notifications.
6. Status Oversight | Dispatcher monitors active rides. | Dispatcher can click any active ride to see the 5-minute wait timer status, current driver location, and initiate in-app communication if necessary.
7. Emergency Handling | An emergency alert is triggered (Flow 8.1). | Ride flashes red on the map/list. High-priority audible alert sounds. System displays captured GPS, ride details, and locks the ride status. Dispatcher must manually resolve the lock after taking action.

6. SYSTEM INTERACTIONS AND CONSTRAINTS

6.1. Push Notification Triggers (Summary)
| Role | Trigger Event | Recipient |
|---|---|---|
| System/Dispatcher | Ride Request Submitted | Rider (Implicit confirmation) |
| System/Dispatcher | Ride Assigned | Rider, Driver |
| Driver | Driver Marks "On the Way" | Rider |
| Driver | Driver Marks "Arrived" | Rider |
| Rider/Driver/Dispatcher | Message Sent | Other connected users in the active ride |
| Driver | Driver Marks "No-Show" | Dispatcher (Alert) |

6.2. Communication Logging
All text messages exchanged between users during active rides are stored in the database associated with the specific Ride ID, including sender, recipient, and timestamp.

6.3. Emergency Protocol Activation (Rider or Driver)
1. Trigger: User presses the clearly marked Emergency Button.
2. System Action: Immediately sends real-time GPS location, Ride ID, user details, and timestamp to Dispatcher and Master Admin interfaces simultaneously.
3. Ride Lock: The active ride status is frozen until manually unlocked by Dispatch or Admin.

6.4. Driver Shift Management
Drivers must explicitly check in and check out via the mobile app. The system logs the duration of the active shift, and only drivers checked in are eligible for assignment.

## Styling Guidelines
ACES+ Styling Guidelines Document

1. Introduction

This document outlines the visual style and interface principles for the ACES+ Transportation Management Platform. The goal of ACES+ styling is to create an interface that is modern, clean, intuitive, and trustworthy, reflecting the expected quality of a core college service while aligning generally with Augustana College's visual identity.

2. Design Philosophy

ACES+ prioritizes clarity, efficiency, and safety. The design language is:

*   **Functional:** Every element serves a clear purpose, especially for high-frequency tasks (like driver status updates).
*   **Transparent:** Real-time data visualization is key to building rider trust (wait times, tracking).
*   **Focused:** The interface minimizes distractions, particularly for drivers, adhering to safety principles.
*   **Familiar:** While not strictly enforcing official college branding in MVP, the aesthetic should feel professional and comfortable to the campus community.

3. Color Palette

The palette is inspired by traditional academic and collegiate tones, favoring high contrast for accessibility and clear data representation.

Primary Color (Augustana Blue Influence):

*   Name: Deep Navy
*   Hex: #001F3F
*   Usage: Primary backgrounds, main headers, key interactive elements (buttons).

Secondary Accent Color (Augustana Gold Influence):

*   Name: Bright Gold
*   Hex: #FFC72C
*   Usage: Highlighting important real-time status changes, alerts, primary calls-to-action (CTA) that require immediate attention (e.g., New Ride Assignment).

Neutral Palette:

*   Background/Canvas: #FFFFFF (Pure White)
*   Primary Text/Icons: #1A1A1A (Near Black for high readability)
*   Secondary Text/Labels: #6B7280 (Gray for metadata, disabled states)
*   Borders/Dividers: #E5E7EB (Light Gray)

Status Colors:

*   Success (Ride Completed, Confirmed): #10B981 (Green)
*   Warning/Pending (Ride Scheduled, Awaiting Assignment): #F59E0B (Amber)
*   Error/Alert (No-Show, Emergency): #EF4444 (Red)

4. Typography

For the MVP, a standard, highly readable, sans-serif typeface system will be used. This ensures cross-platform consistency and readability, especially on mobile devices.

Typeface Family:

*   Primary Font Stack: System Default Sans-Serif (e.g., San Francisco for iOS, Roboto for Android, or a robust web default like Arial/Helvetica).

Type Scale (Relative Sizing):

| Role | Size (px/rem approximation) | Weight | Usage |
| :--- | :--- | :--- | :--- |
| H1 (Screen Title) | 28px | Bold (700) | Main dashboard titles, critical alerts |
| H2 (Section Header) | 22px | Semi-Bold (600) | Dashboard panels, major feature headers |
| Body Large (Primary Data) | 16px | Regular (400) | Ride status, ETA display, actionable text |
| Body Standard | 14px | Regular (400) | General interface text, descriptions |
| Caption/Metadata | 12px | Light (300) | Timestamps, small labels, status details |

Font Usage Rules:

*   Use sufficient contrast (Primary Text on Light backgrounds; White text on Deep Navy backgrounds).
*   Avoid overly stylized or decorative fonts.

5. Iconography

Icons should be simple, universally recognizable, and monochromatic (using the Primary Text color unless used to convey status).

*   Style: Outlined or filled line icons (e.g., Material Icons or Font Awesome style).
*   Usage: Map markers (Rider/Driver), navigation, status indicators, communication buttons.
*   Consistency: Use the same icon library across all three user types (Rider, Driver, Dispatcher).

6. UI/UX Principles by Role

6.1. Rider Experience

*   **Goal:** Certainty and Visibility.
*   **Map Interaction:** Map view should dominate the request and tracking screens. Pickup/drop-off selection must be clear, utilizing predefined campus names alongside map pins.
*   **Feedback Loop:** Immediate confirmation upon request submission is mandatory. Status updates must use large, clear text blocks and corresponding status colors.
*   **Wait Time Display:** The Estimated Time of Arrival (ETA) must be prominently displayed, updated in real-time (targeting the 1-3 second refresh window).

6.2. Driver Interface

*   **Goal:** Minimal Distraction and Fixed Workflow.
*   **Safety First:** The interface must be optimized for one-tap status changes. Navigation instructions (via Google Maps integration) should take precedence when a ride is active.
*   **Workflow Enforcement:** Buttons for status changes (On the Way, Arrived, Started) must follow the prescribed sequence strictly. Once “Arrived,” the 5-minute timer must be visually clear without being intrusive.
*   **High Contrast:** Colors should be clear even in variable lighting conditions (e.g., bright sunlight).

6.3. Dispatcher Dashboard

*   **Goal:** System-wide Visibility and Control.
*   **Map Centrality:** The map visualization showing all active drivers, riders, and pending requests is the primary component.
*   **Data Density:** Information panels (Queue, Active Rides List) should display critical information concisely (e.g., ETA suggestion, ride ID, time since request).
*   **Color Coding:** Use status colors judiciously to draw the eye to critical items needing immediate attention (e.g., unassigned high-priority requests, emergency alerts).
*   **Emergency Flagging:** Emergency alerts must override all other interface elements with high contrast (using the Error/Alert red) until acknowledged and resolved.

7. Layout and Spacing

*   **Grid System:** Use a responsive 12-column grid system where applicable (especially for the Dispatcher web view). Mobile views will prioritize vertical stacking.
*   **Padding and Margins:** Maintain generous white space to prevent visual clutter. Standard spacing units should be multiples of 8px (e.g., 8px, 16px, 24px).
*   **Component Sizing:** Interactive elements (buttons, input fields) should meet minimum touch target sizes (e.g., 44px height/width on mobile).

8. Component Library (MVP Focus)

*   **Buttons:**
    *   Primary CTA: Filled with Deep Navy, white text.
    *   Secondary Actions: Outline style or text-only, using Deep Navy or secondary colors.
    *   Driver Status Buttons: Large, distinct, and sequential (e.g., Arrived button only active after 'On the Way' is tapped).
*   **Cards/Containers:** Use containers with subtle borders (#E5E7EB) or very light background shading (e.g., #F9FAFB) to separate information blocks on dashboards.
*   **Input Fields:** Clean, minimal border required only when focused or containing an error. Text input should use the Primary Text color.
*   **Notifications/Toasts:** Use transient notifications (Toasts) for non-critical success messages (e.g., \"Ride Cancelled\"). Use persistent banners for critical events if necessary.

9. Data Visualization

*   **Maps:** Standard Google Maps styling will be used. Custom markers must clearly distinguish Rider pins from Driver pins (e.g., Rider = simple dot, Driver = vehicle icon).
*   **Analytics (Admin):** Charts and graphs should use the Deep Navy and Bright Gold as primary colors for data series to maintain brand consistency. Ensure data labels are clear and legible.

10. Future Refinement Notes

*   **Official Branding:** Future phases should incorporate exact Augustana College color HEX codes and approved typography if official guidelines are provided.
*   **Accessibility:** Detailed WCAG compliance checks (color contrast ratios beyond minimums, keyboard navigation standards) will be implemented in later stages.
*   **Micro-interactions:** Introduce subtle transition animations to confirm user actions without slowing down the core workflows.

