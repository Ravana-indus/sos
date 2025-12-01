# Requirements Document

## Introduction

The Sri Lanka Flood Relief Transparency Platform is a nationwide system designed to provide real-time visibility and transparency for flood relief operations. The platform addresses coordination failures between government agencies, NGOs, donors, and affected populations by creating a single, public, tamper-proof ledger of relief needs, donations, requests, and distributions. The system operates on a "100% Public Read, Controlled Write" model where all information is publicly accessible in real-time, while write operations are controlled through coordinator authentication.

## Glossary

- **Platform**: The Sri Lanka Flood Relief Transparency Platform system
- **District**: Administrative division level 1 in Sri Lanka
- **DS Division**: Divisional Secretariat, administrative division level 2
- **GS Division**: Grama Sevaka Division, administrative division level 3 (smallest unit)
- **Public Viewer**: Any person accessing the platform without authentication
- **Donor**: Individual or organization contributing relief items
- **Public Requester**: Affected individual or family requesting assistance
- **Coordinator**: Authenticated government or NGO staff managing relief operations
- **Super Admin**: System administrator with full platform management privileges
- **Collection Point**: Physical location where donated items are received and stored
- **Dispatch**: Transfer of relief items from collection point to GS division
- **Delivery Proof**: Evidence (photo/document) confirming donation delivery
- **Need**: Published requirement for relief items at DS or GS level
- **Request**: Help request submitted by affected individual/family
- **Donation**: Pledged or delivered relief items from donor

## Requirements

### Requirement 1: Public Data Visibility

**User Story:** As a Public Viewer, I want to access all relief information without authentication, so that I can monitor relief operations transparently.

#### Acceptance Criteria

1. WHEN a Public Viewer accesses the Platform THEN the Platform SHALL display the national dashboard without requiring authentication
2. WHEN a Public Viewer selects a District THEN the Platform SHALL display all DS Divisions within that District
3. WHEN a Public Viewer selects a DS Division THEN the Platform SHALL display all GS Divisions within that DS Division
4. WHEN a Public Viewer views a GS Division THEN the Platform SHALL display all Needs, Requests, Donations, Collection Points, and Dispatches for that GS Division
5. WHEN a Public Viewer requests data export THEN the Platform SHALL provide downloadable data in CSV and JSON formats

### Requirement 2: Geographic Navigation

**User Story:** As a Public Viewer, I want to navigate through geographic hierarchies, so that I can find information relevant to specific areas.

#### Acceptance Criteria

1. WHEN the Platform displays the national dashboard THEN the Platform SHALL show a map visualization of all Districts
2. WHEN a Public Viewer clicks on a District THEN the Platform SHALL navigate to that District's detail view
3. WHEN the Platform displays a District view THEN the Platform SHALL show all DS Divisions within that District
4. WHEN a Public Viewer clicks on a DS Division THEN the Platform SHALL navigate to that DS Division's detail view
5. WHEN the Platform displays a DS Division view THEN the Platform SHALL show all GS Divisions within that DS Division

### Requirement 3: Donation Submission

**User Story:** As a Donor, I want to submit donation pledges without authentication, so that I can quickly commit to providing relief items.

#### Acceptance Criteria

1. WHEN a Donor accesses the donation form THEN the Platform SHALL display options to donate to a GS Division or Collection Point
2. WHEN a Donor submits a donation THEN the Platform SHALL accept donor name, contact number, organization name, item types, and quantities
3. WHEN a Donor chooses to remain anonymous THEN the Platform SHALL accept "Anonymous" as the donor name
4. WHEN a Donor submits a valid donation form THEN the Platform SHALL create a donation record with status "pledged"
5. WHEN a donation record is created THEN the Platform SHALL update the public dashboard in real-time

### Requirement 4: Delivery Proof Management

**User Story:** As a Donor, I want to upload proof of delivery, so that my donation status can be verified and marked as delivered.

#### Acceptance Criteria

1. WHEN a Donor uploads delivery proof for a donation THEN the Platform SHALL accept image or document files
2. WHEN delivery proof is uploaded THEN the Platform SHALL associate the proof with the corresponding donation record
3. WHEN delivery proof is successfully uploaded THEN the Platform SHALL update the donation status to "delivered"
4. WHEN a donation status changes to "delivered" THEN the Platform SHALL update the public dashboard in real-time
5. WHEN a Public Viewer views a donation THEN the Platform SHALL display the delivery proof if available

### Requirement 5: Public Help Requests

**User Story:** As a Public Requester, I want to submit help requests without authentication, so that I can quickly request assistance during emergencies.

#### Acceptance Criteria

1. WHEN a Public Requester accesses the request form THEN the Platform SHALL require selection of District, DS Division, and GS Division
2. WHEN a Public Requester submits a request THEN the Platform SHALL accept display name, phone number, address, situation description, and items needed
3. WHEN a Public Requester submits a valid request THEN the Platform SHALL create a request record with a unique tracking code
4. WHEN a request is created THEN the Platform SHALL display the tracking code to the Public Requester
5. WHEN a Public Requester enters a tracking code THEN the Platform SHALL display the current status of that request

### Requirement 6: Need Management

**User Story:** As a Coordinator, I want to publish and update relief needs at DS and GS levels, so that donors know what items are required in specific areas.

#### Acceptance Criteria

1. WHEN a Coordinator creates a need THEN the Platform SHALL require authentication before allowing the operation
2. WHEN a Coordinator creates a need THEN the Platform SHALL accept DS Division or GS Division, item type, quantity needed, and priority level
3. WHEN a Coordinator updates a need THEN the Platform SHALL modify the existing need record
4. WHEN a need is created or updated THEN the Platform SHALL update the public dashboard in real-time
5. WHEN a Coordinator deletes a need THEN the Platform SHALL remove the need from public view

### Requirement 7: Collection Point Management

**User Story:** As a Coordinator, I want to manage collection points, so that donors know where to deliver items and stock levels are tracked.

#### Acceptance Criteria

1. WHEN a Coordinator creates a collection point THEN the Platform SHALL accept name, address, contact information, and operating hours
2. WHEN a Coordinator updates collection point stock THEN the Platform SHALL accept item type and quantity changes
3. WHEN collection point stock is updated THEN the Platform SHALL update the public dashboard in real-time
4. WHEN a Public Viewer views a collection point THEN the Platform SHALL display current stock levels for all item types
5. WHEN a Coordinator deactivates a collection point THEN the Platform SHALL mark it as inactive in the public view

### Requirement 8: Dispatch Operations

**User Story:** As a Coordinator, I want to create dispatches from collection points to GS divisions, so that relief item movements are tracked transparently.

#### Acceptance Criteria

1. WHEN a Coordinator creates a dispatch THEN the Platform SHALL require source collection point, destination GS Division, item types, and quantities
2. WHEN a dispatch is created THEN the Platform SHALL reduce the collection point stock by the dispatched quantities
3. WHEN a dispatch is created THEN the Platform SHALL set the dispatch status to "in-transit"
4. WHEN a Coordinator marks a dispatch as delivered THEN the Platform SHALL update the dispatch status to "delivered"
5. WHEN a dispatch status changes THEN the Platform SHALL update the public dashboard in real-time

### Requirement 9: Donation Verification

**User Story:** As a Coordinator, I want to verify and approve donations, so that only legitimate donations are reflected in the system.

#### Acceptance Criteria

1. WHEN a Coordinator views pending donations THEN the Platform SHALL display all donations with status "pledged"
2. WHEN a Coordinator approves a donation THEN the Platform SHALL update the donation status to "approved"
3. WHEN a Coordinator rejects a donation THEN the Platform SHALL update the donation status to "rejected" with a reason
4. WHEN a donation status changes THEN the Platform SHALL update the public dashboard in real-time
5. WHEN a Public Viewer views a donation THEN the Platform SHALL display the current verification status

### Requirement 10: Request Management

**User Story:** As a Coordinator, I want to manage public help requests, so that I can track which requests have been fulfilled.

#### Acceptance Criteria

1. WHEN a Coordinator views requests THEN the Platform SHALL display all requests for their assigned areas
2. WHEN a Coordinator updates a request status THEN the Platform SHALL accept status values "pending", "in-progress", "fulfilled", or "closed"
3. WHEN a Coordinator adds notes to a request THEN the Platform SHALL store the notes with timestamp and coordinator identity
4. WHEN a request status changes THEN the Platform SHALL update the public dashboard in real-time
5. WHEN a Coordinator closes a request THEN the Platform SHALL require a closure reason

### Requirement 11: Real-Time Updates

**User Story:** As a Public Viewer, I want to see updates in real-time, so that I have the most current information about relief operations.

#### Acceptance Criteria

1. WHEN any data changes occur THEN the Platform SHALL broadcast updates to all connected clients within 2 seconds
2. WHEN a Public Viewer has the dashboard open THEN the Platform SHALL update displayed data without requiring page refresh
3. WHEN a new donation is submitted THEN the Platform SHALL update all relevant dashboard views in real-time
4. WHEN a dispatch is created THEN the Platform SHALL update collection point stock displays in real-time
5. WHEN a request status changes THEN the Platform SHALL update the request tracking view in real-time

### Requirement 12: Multi-Language Support

**User Story:** As a Public Viewer, I want to use the platform in my preferred language, so that I can understand all information clearly.

#### Acceptance Criteria

1. WHEN a Public Viewer accesses the Platform THEN the Platform SHALL provide language options for Sinhala, Tamil, and English
2. WHEN a Public Viewer selects a language THEN the Platform SHALL display all interface text in the selected language
3. WHEN a Public Viewer changes language THEN the Platform SHALL persist the language preference for subsequent visits
4. WHEN user-generated content is displayed THEN the Platform SHALL show the content in the language it was submitted
5. WHEN system messages are displayed THEN the Platform SHALL translate them to the user's selected language

### Requirement 13: Authentication and Authorization

**User Story:** As a Super Admin, I want to manage coordinator accounts, so that only authorized personnel can perform write operations.

#### Acceptance Criteria

1. WHEN a Super Admin creates a coordinator account THEN the Platform SHALL require email, name, role, and assigned areas
2. WHEN a Coordinator attempts to log in THEN the Platform SHALL verify credentials using Supabase authentication
3. WHEN a Coordinator is authenticated THEN the Platform SHALL grant access only to their assigned geographic areas
4. WHEN a Super Admin deactivates a coordinator account THEN the Platform SHALL immediately revoke all access privileges
5. WHEN an unauthenticated user attempts a write operation THEN the Platform SHALL reject the operation and return an authentication error

### Requirement 14: Data Export

**User Story:** As a Public Viewer, I want to download relief data, so that I can perform independent analysis and verification.

#### Acceptance Criteria

1. WHEN a Public Viewer requests data export THEN the Platform SHALL provide options for CSV and JSON formats
2. WHEN a Public Viewer selects a data export format THEN the Platform SHALL generate a file containing all public data
3. WHEN a data export is generated THEN the Platform SHALL include needs, requests, donations, collection points, and dispatches
4. WHEN a data export is generated THEN the Platform SHALL include timestamps for all records
5. WHEN a Public Viewer downloads an export file THEN the Platform SHALL deliver the file within 5 seconds for datasets under 10,000 records

### Requirement 15: Dashboard Visualizations

**User Story:** As a Public Viewer, I want to see visual representations of relief data, so that I can quickly understand the overall situation.

#### Acceptance Criteria

1. WHEN the Platform displays the national dashboard THEN the Platform SHALL show aggregate statistics for total needs, donations, and requests
2. WHEN the Platform displays a District view THEN the Platform SHALL show a map with DS Division boundaries
3. WHEN the Platform displays relief statistics THEN the Platform SHALL use charts to show donation status distribution
4. WHEN the Platform displays collection point information THEN the Platform SHALL show stock levels as visual indicators
5. WHEN the Platform displays dispatch information THEN the Platform SHALL show dispatch routes on a map

### Requirement 16: Mobile Responsiveness

**User Story:** As a Public Viewer using a mobile device, I want the platform to work well on my device, so that I can access information anywhere.

#### Acceptance Criteria

1. WHEN a Public Viewer accesses the Platform on a mobile device THEN the Platform SHALL display a mobile-optimized layout
2. WHEN the Platform displays forms on mobile THEN the Platform SHALL use mobile-appropriate input controls
3. WHEN the Platform displays maps on mobile THEN the Platform SHALL support touch gestures for navigation
4. WHEN the Platform displays tables on mobile THEN the Platform SHALL use responsive table layouts or card views
5. WHEN a Public Viewer uploads files on mobile THEN the Platform SHALL support camera capture for delivery proof

### Requirement 17: Data Integrity

**User Story:** As a Coordinator, I want the system to maintain data consistency, so that relief operations are accurately tracked.

#### Acceptance Criteria

1. WHEN a dispatch is created THEN the Platform SHALL verify that collection point stock is sufficient before allowing the operation
2. WHEN collection point stock is updated THEN the Platform SHALL prevent negative stock quantities
3. WHEN a donation is marked as delivered THEN the Platform SHALL require delivery proof to be uploaded
4. WHEN concurrent updates occur on the same record THEN the Platform SHALL use optimistic locking to prevent data conflicts
5. WHEN a data validation error occurs THEN the Platform SHALL display a clear error message and prevent the invalid operation

### Requirement 18: Audit Trail

**User Story:** As a Super Admin, I want to track all write operations, so that I can audit system usage and detect anomalies.

#### Acceptance Criteria

1. WHEN a Coordinator performs a write operation THEN the Platform SHALL log the operation with timestamp, user identity, and affected records
2. WHEN a Super Admin views audit logs THEN the Platform SHALL display all logged operations with filtering options
3. WHEN an audit log entry is created THEN the Platform SHALL include before and after values for modified records
4. WHEN a Super Admin exports audit logs THEN the Platform SHALL provide the logs in CSV format
5. WHEN audit logs are stored THEN the Platform SHALL retain them for a minimum of 2 years

### Requirement 19: Performance Requirements

**User Story:** As a Public Viewer, I want the platform to load quickly, so that I can access information without delays during emergencies.

#### Acceptance Criteria

1. WHEN a Public Viewer loads the national dashboard THEN the Platform SHALL display initial content within 3 seconds on a 3G connection
2. WHEN a Public Viewer navigates between views THEN the Platform SHALL complete navigation within 1 second
3. WHEN the Platform processes a donation submission THEN the Platform SHALL complete the operation within 2 seconds
4. WHEN the Platform displays a list of 100 records THEN the Platform SHALL render the list within 1 second
5. WHEN the Platform handles 1000 concurrent users THEN the Platform SHALL maintain response times under 3 seconds

### Requirement 20: Error Handling

**User Story:** As a Public Viewer, I want clear error messages when something goes wrong, so that I understand what happened and what to do next.

#### Acceptance Criteria

1. WHEN a network error occurs THEN the Platform SHALL display a user-friendly error message indicating connectivity issues
2. WHEN a form submission fails validation THEN the Platform SHALL highlight invalid fields and display specific error messages
3. WHEN a file upload fails THEN the Platform SHALL display the failure reason and allow retry
4. WHEN the Platform encounters a server error THEN the Platform SHALL display a generic error message and log detailed error information
5. WHEN an error occurs during real-time updates THEN the Platform SHALL attempt automatic reconnection without user intervention
