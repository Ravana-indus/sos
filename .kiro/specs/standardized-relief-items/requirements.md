# Requirements Document: Standardized Relief Items

## Introduction

The flood relief platform currently allows free-text entry for item types across donations, requests, stock management, and dispatches. This creates inconsistencies (e.g., "Rice", "rice", "Rice 1kg", "Basmati Rice") that prevent accurate tracking, matching, and analytics. This feature introduces a standardized item catalog with predefined categories, units of measurement, and multilingual support to enable automatic tracking, intelligent matching between donations and requests, and detailed analytics across the entire relief supply chain.

## Glossary

- **Relief Item Catalog**: A centralized database table containing standardized relief items with unique identifiers, categories, names in multiple languages, and standard units of measurement.
- **Item Category**: A classification grouping for relief items (e.g., Food, Water, Medical Supplies, Clothing, Shelter Materials).
- **Standard Unit**: The default unit of measurement for an item (e.g., kg, liters, pieces, boxes).
- **Item Mapping**: The process of converting existing free-text item entries to standardized catalog items.
- **Donation System**: The component that handles pledges and deliveries of relief supplies from donors.
- **Request System**: The component that handles relief requests from affected individuals.
- **Stock Management System**: The component that tracks inventory at collection points.
- **Dispatch System**: The component that manages distribution of items from collection points to affected areas.
- **Analytics Engine**: The component that generates reports and insights from relief operations data.
- **Coordinator Interface**: The web interface used by relief coordinators to manage operations.
- **Public Interface**: The web interface used by donors and requesters to interact with the platform.

## Requirements

### Requirement 1: Item Catalog Management

**User Story:** As a system administrator, I want to manage a standardized catalog of relief items, so that all users work with consistent item definitions across the platform.

#### Acceptance Criteria

1. THE Relief Item Catalog SHALL store items with unique identifiers, category, names in English/Sinhala/Tamil, standard unit, and active status
2. WHEN an administrator creates a new catalog item THEN the system SHALL validate that the item name is unique within its category for each language
3. WHEN an administrator updates a catalog item THEN the system SHALL preserve the item's historical usage in existing records
4. THE Relief Item Catalog SHALL support hierarchical categories with parent-child relationships
5. WHEN an administrator deactivates a catalog item THEN the system SHALL prevent new entries using that item while preserving existing records

### Requirement 2: Donation Item Standardization

**User Story:** As a donor, I want to select relief items from a standardized list, so that my donation is accurately tracked and matched with needs.

#### Acceptance Criteria

1. WHEN a donor creates a donation THEN the Donation System SHALL require selection from the active Relief Item Catalog
2. WHEN a donor selects an item THEN the Donation System SHALL display the item name in the donor's selected language
3. WHEN a donor enters quantity THEN the Donation System SHALL display and validate against the item's standard unit
4. THE Donation System SHALL store the catalog item ID rather than free-text item names
5. WHEN displaying donation history THEN the Donation System SHALL show current item names from the catalog even if the item was renamed

### Requirement 3: Request Item Standardization

**User Story:** As a person in need, I want to request relief items from a standardized list, so that coordinators can accurately understand and fulfill my needs.

#### Acceptance Criteria

1. WHEN a requester creates a request THEN the Request System SHALL require selection from the active Relief Item Catalog
2. WHEN a requester selects an item THEN the Request System SHALL display the item name in the requester's selected language
3. WHEN a requester enters quantity THEN the Request System SHALL display and validate against the item's standard unit
4. THE Request System SHALL store catalog item IDs in a structured format rather than JSON with free-text keys
5. WHEN displaying request details THEN the Request System SHALL show current item names from the catalog

### Requirement 4: Stock Management Standardization

**User Story:** As a coordinator, I want to manage collection point inventory using standardized items, so that I can accurately track available supplies and identify shortages.

#### Acceptance Criteria

1. WHEN a coordinator updates stock THEN the Stock Management System SHALL require selection from the active Relief Item Catalog
2. THE Stock Management System SHALL store the catalog item ID rather than free-text item names
3. WHEN displaying stock levels THEN the Stock Management System SHALL show items grouped by category
4. WHEN stock reaches zero THEN the Stock Management System SHALL retain the stock record for historical tracking
5. THE Stock Management System SHALL display quantities with their standard units

### Requirement 5: Dispatch Standardization

**User Story:** As a coordinator, I want to create dispatches using standardized items, so that distributions are accurately tracked and reported.

#### Acceptance Criteria

1. WHEN a coordinator creates a dispatch THEN the Dispatch System SHALL require selection from the active Relief Item Catalog
2. WHEN a coordinator selects an item THEN the Dispatch System SHALL validate that sufficient stock exists at the collection point
3. THE Dispatch System SHALL store the catalog item ID rather than free-text item names
4. WHEN a dispatch is created THEN the Dispatch System SHALL automatically update collection point stock levels
5. WHEN displaying dispatch history THEN the Dispatch System SHALL show current item names from the catalog

### Requirement 6: Needs Assessment Standardization

**User Story:** As a coordinator, I want to publish needs using standardized items, so that donors can see exactly what is required in each area.

#### Acceptance Criteria

1. WHEN a coordinator creates a need THEN the system SHALL require selection from the active Relief Item Catalog
2. THE system SHALL store the catalog item ID rather than free-text item names
3. WHEN displaying needs THEN the system SHALL show items grouped by category and priority
4. WHEN a need is fulfilled THEN the system SHALL update the need status while preserving the item reference
5. THE system SHALL display quantities with their standard units

### Requirement 7: Data Migration

**User Story:** As a system administrator, I want to migrate existing free-text items to standardized catalog items, so that historical data remains accessible and consistent.

#### Acceptance Criteria

1. THE system SHALL provide a migration script that analyzes existing free-text item entries
2. WHEN the migration script runs THEN the system SHALL create catalog items for unique item types found in existing data
3. WHEN the migration script runs THEN the system SHALL update all existing records to reference catalog item IDs
4. THE migration script SHALL generate a report of items that require manual review for categorization
5. WHEN migration is complete THEN the system SHALL maintain referential integrity across all tables

### Requirement 8: Analytics and Reporting

**User Story:** As a coordinator or administrator, I want to view analytics based on standardized items, so that I can make data-driven decisions about relief operations.

#### Acceptance Criteria

1. WHEN viewing analytics THEN the Analytics Engine SHALL aggregate data by catalog item across donations, requests, stock, and dispatches
2. THE Analytics Engine SHALL calculate supply-demand gaps by comparing donations and stock against requests and needs
3. WHEN generating reports THEN the Analytics Engine SHALL group items by category for summary views
4. THE Analytics Engine SHALL track item flow from donation through stock to dispatch and fulfillment
5. WHEN exporting data THEN the Analytics Engine SHALL include item names in all selected languages

### Requirement 9: Intelligent Matching

**User Story:** As a coordinator, I want the system to automatically suggest matches between donations and requests, so that I can efficiently allocate resources.

#### Acceptance Criteria

1. WHEN a donation is approved THEN the system SHALL identify pending requests for the same catalog item in the same geographic area
2. THE system SHALL calculate match scores based on item type, quantity, geographic proximity, and request priority
3. WHEN displaying match suggestions THEN the system SHALL show the top 5 matches with scores and relevant details
4. WHEN a coordinator accepts a match THEN the system SHALL create a dispatch and update request status
5. THE system SHALL prioritize high-priority requests and older requests in match scoring

### Requirement 10: User Interface Components

**User Story:** As a user of the platform, I want intuitive item selection interfaces, so that I can quickly find and select the items I need.

#### Acceptance Criteria

1. THE Coordinator Interface SHALL provide a searchable dropdown with category filtering for item selection
2. WHEN a user types in the item selector THEN the system SHALL filter items by name in the user's selected language
3. THE Public Interface SHALL display items grouped by category with icons for visual recognition
4. WHEN an item is selected THEN the system SHALL display the standard unit and allow quantity entry
5. THE system SHALL show item descriptions or examples when available to help users make correct selections

### Requirement 11: Multilingual Support

**User Story:** As a user who speaks Sinhala or Tamil, I want to see item names in my language, so that I can accurately identify and select items.

#### Acceptance Criteria

1. WHEN the user's language is set to Sinhala THEN the system SHALL display item names from the name_si field
2. WHEN the user's language is set to Tamil THEN the system SHALL display item names from the name_ta field
3. WHEN the user's language is set to English THEN the system SHALL display item names from the name_en field
4. WHEN an item name is not available in the selected language THEN the system SHALL fall back to English
5. THE system SHALL allow searching items in any of the three languages regardless of the selected interface language

### Requirement 12: Audit Trail

**User Story:** As a system administrator, I want to track changes to the item catalog, so that I can maintain data integrity and accountability.

#### Acceptance Criteria

1. WHEN a catalog item is created THEN the system SHALL record the administrator ID and timestamp
2. WHEN a catalog item is updated THEN the system SHALL record the change in the audit log with old and new values
3. WHEN a catalog item is deactivated THEN the system SHALL record the reason and administrator ID
4. THE system SHALL maintain a complete history of catalog changes accessible to administrators
5. WHEN viewing audit logs THEN the system SHALL display changes in chronological order with user details
