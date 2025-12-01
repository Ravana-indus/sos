# Design Document: Standardized Relief Items

## Overview

This design introduces a centralized relief item catalog system that replaces free-text item entries with standardized, multilingual item definitions. The system enables accurate tracking, intelligent matching, and detailed analytics across the entire relief supply chain by ensuring all donations, requests, stock records, dispatches, and needs reference a common item catalog.

The design maintains the platform's core principles of public transparency, mobile-first interface, and real-time updates while adding structured data management for relief items. The migration strategy ensures existing data is preserved and converted to the new standardized format without data loss.

### Key Design Goals

1. **Data Consistency**: Single source of truth for item definitions across all modules
2. **Multilingual Support**: Item names in English, Sinhala, and Tamil with language-aware search
3. **Backward Compatibility**: Existing records migrated without breaking functionality
4. **Analytics-Ready**: Structured data enables aggregation and reporting
5. **Intelligent Matching**: Automated suggestion of donation-request matches
6. **User-Friendly**: Intuitive item selection with category filtering and search
7. **Audit Trail**: Complete history of catalog changes for accountability

## Architecture

### Database Schema Changes

#### New Table: relief_items

```sql
CREATE TABLE relief_items (
  id SERIAL PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES item_categories(id),
  name_en VARCHAR(200) NOT NULL,
  name_si VARCHAR(200) NOT NULL,
  name_ta VARCHAR(200) NOT NULL,
  description_en TEXT,
  description_si TEXT,
  description_ta TEXT,
  standard_unit VARCHAR(50) NOT NULL, -- 'kg', 'liters', 'pieces', 'boxes', 'packets'
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT unique_item_name_en UNIQUE(category_id, name_en),
  CONSTRAINT unique_item_name_si UNIQUE(category_id, name_si),
  CONSTRAINT unique_item_name_ta UNIQUE(category_id, name_ta)
);

CREATE INDEX idx_relief_items_category ON relief_items(category_id);
CREATE INDEX idx_relief_items_active ON relief_items(is_active);
CREATE INDEX idx_relief_items_name_en ON relief_items(name_en);
CREATE INDEX idx_relief_items_name_si ON relief_items(name_si);
CREATE INDEX idx_relief_items_name_ta ON relief_items(name_ta);
```

#### New Table: item_categories

```sql
CREATE TABLE item_categories (
  id SERIAL PRIMARY KEY,
  parent_id INTEGER REFERENCES item_categories(id),
  name_en VARCHAR(100) NOT NULL,
  name_si VARCHAR(100) NOT NULL,
  name_ta VARCHAR(100) NOT NULL,
  icon VARCHAR(50), -- Icon identifier for UI
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT unique_category_name_en UNIQUE(parent_id, name_en),
  CONSTRAINT unique_category_name_si UNIQUE(parent_id, name_si),
  CONSTRAINT unique_category_name_ta UNIQUE(parent_id, name_ta)
);

CREATE INDEX idx_item_categories_parent ON item_categories(parent_id);
CREATE INDEX idx_item_categories_active ON item_categories(is_active);
```

#### Modified Table: donations

```sql
ALTER TABLE donations 
  ADD COLUMN relief_item_id INTEGER REFERENCES relief_items(id),
  ADD COLUMN legacy_item_type VARCHAR(100); -- Preserve original for migration

-- Migrate existing data
UPDATE donations SET legacy_item_type = item_type;

-- After migration, make relief_item_id required
ALTER TABLE donations ALTER COLUMN relief_item_id SET NOT NULL;
ALTER TABLE donations DROP COLUMN item_type;

CREATE INDEX idx_donations_relief_item ON donations(relief_item_id);
```

#### Modified Table: needs

```sql
ALTER TABLE needs 
  ADD COLUMN relief_item_id INTEGER REFERENCES relief_items(id),
  ADD COLUMN legacy_item_type VARCHAR(100);

UPDATE needs SET legacy_item_type = item_type;

ALTER TABLE needs ALTER COLUMN relief_item_id SET NOT NULL;
ALTER TABLE needs DROP COLUMN item_type;

CREATE INDEX idx_needs_relief_item ON needs(relief_item_id);
```

#### Modified Table: collection_point_stock

```sql
ALTER TABLE collection_point_stock 
  ADD COLUMN relief_item_id INTEGER REFERENCES relief_items(id),
  ADD COLUMN legacy_item_type VARCHAR(100);

UPDATE collection_point_stock SET legacy_item_type = item_type;

ALTER TABLE collection_point_stock ALTER COLUMN relief_item_id SET NOT NULL;
ALTER TABLE collection_point_stock DROP COLUMN item_type;

-- Update unique constraint
ALTER TABLE collection_point_stock DROP CONSTRAINT IF EXISTS unique_collection_point_item;
ALTER TABLE collection_point_stock 
  ADD CONSTRAINT unique_collection_point_item UNIQUE(collection_point_id, relief_item_id);

CREATE INDEX idx_stock_relief_item ON collection_point_stock(relief_item_id);
```

#### Modified Table: dispatches

```sql
ALTER TABLE dispatches 
  ADD COLUMN relief_item_id INTEGER REFERENCES relief_items(id),
  ADD COLUMN legacy_item_type VARCHAR(100);

UPDATE dispatches SET legacy_item_type = item_type;

ALTER TABLE dispatches ALTER COLUMN relief_item_id SET NOT NULL;
ALTER TABLE dispatches DROP COLUMN item_type;

CREATE INDEX idx_dispatches_relief_item ON dispatches(relief_item_id);
```

#### New Table: request_items

```sql
-- Replace JSON items_needed with structured table
CREATE TABLE request_items (
  id SERIAL PRIMARY KEY,
  request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  relief_item_id INTEGER NOT NULL REFERENCES relief_items(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT unique_request_item UNIQUE(request_id, relief_item_id)
);

CREATE INDEX idx_request_items_request ON request_items(request_id);
CREATE INDEX idx_request_items_relief_item ON request_items(relief_item_id);
```

#### Modified Table: requests

```sql
-- Keep items_needed as JSON for backward compatibility during migration
ALTER TABLE requests 
  ADD COLUMN legacy_items_needed JSONB;

UPDATE requests SET legacy_items_needed = items_needed;

-- After migration, items will be in request_items table
-- items_needed column can be dropped after confirming migration success
```

#### New Table: item_match_suggestions

```sql
CREATE TABLE item_match_suggestions (
  id SERIAL PRIMARY KEY,
  donation_id INTEGER NOT NULL REFERENCES donations(id),
  request_id INTEGER NOT NULL REFERENCES requests(id),
  relief_item_id INTEGER NOT NULL REFERENCES relief_items(id),
  match_score DECIMAL(5,2) NOT NULL, -- 0.00 to 100.00
  quantity_available INTEGER NOT NULL,
  quantity_needed INTEGER NOT NULL,
  suggested_quantity INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'accepted', 'rejected', 'expired'
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  processed_by UUID REFERENCES auth.users(id),
  processed_at TIMESTAMP,
  
  CONSTRAINT unique_match UNIQUE(donation_id, request_id, relief_item_id)
);

CREATE INDEX idx_match_suggestions_donation ON item_match_suggestions(donation_id);
CREATE INDEX idx_match_suggestions_request ON item_match_suggestions(request_id);
CREATE INDEX idx_match_suggestions_status ON item_match_suggestions(status);
CREATE INDEX idx_match_suggestions_score ON item_match_suggestions(match_score DESC);
```

### Data Migration Strategy

#### Phase 1: Catalog Creation

1. Analyze existing item_type values across all tables
2. Normalize variations (trim, lowercase, remove extra spaces)
3. Group similar items using fuzzy matching
4. Create item categories based on common patterns
5. Generate relief_items entries with English names
6. Manual review and translation to Sinhala/Tamil
7. Assign standard units based on item type

#### Phase 2: Data Migration

1. Add new columns to existing tables (relief_item_id, legacy_item_type)
2. Preserve original values in legacy columns
3. Create request_items entries from requests.items_needed JSON
4. Map existing records to catalog items using exact and fuzzy matching
5. Flag unmapped items for manual review
6. Coordinator review and manual mapping of flagged items
7. Validate referential integrity
8. Drop old columns after confirmation

#### Phase 3: Application Updates

1. Update TypeScript types and database interfaces
2. Modify API routes to use relief_item_id
3. Update UI components for item selection
4. Deploy with feature flag for gradual rollout
5. Monitor for issues and rollback capability
6. Remove legacy code after stabilization

## Components and Interfaces

### Backend Components

#### 1. Item Catalog Service (`lib/db/relief-items.ts`)

```typescript
export interface ReliefItem {
  id: number
  category_id: number
  name_en: string
  name_si: string
  name_ta: string
  description_en?: string
  description_si?: string
  description_ta?: string
  standard_unit: string
  is_active: boolean
  created_by?: string
  created_at: string
  updated_at: string
  category?: ItemCategory
}

export interface ItemCategory {
  id: number
  parent_id?: number
  name_en: string
  name_si: string
  name_ta: string
  icon?: string
  display_order: number
  is_active: boolean
  created_at: string
  parent?: ItemCategory
  children?: ItemCategory[]
}

// Get all active items with categories
export async function getActiveReliefItems(locale?: string): Promise<ReliefItem[]>

// Get items by category
export async function getReliefItemsByCategory(categoryId: number, locale?: string): Promise<ReliefItem[]>

// Search items by name
export async function searchReliefItems(query: string, locale?: string): Promise<ReliefItem[]>

// Get item by ID
export async function getReliefItemById(id: number): Promise<ReliefItem | null>

// Admin: Create item
export async function createReliefItem(item: Omit<ReliefItem, 'id' | 'created_at' | 'updated_at'>): Promise<ReliefItem>

// Admin: Update item
export async function updateReliefItem(id: number, updates: Partial<ReliefItem>): Promise<ReliefItem>

// Admin: Deactivate item
export async function deactivateReliefItem(id: number, reason: string): Promise<void>
```

#### 2. Item Categories Service (`lib/db/item-categories.ts`)

```typescript
// Get all active categories
export async function getActiveCategories(locale?: string): Promise<ItemCategory[]>

// Get category tree (with children)
export async function getCategoryTree(locale?: string): Promise<ItemCategory[]>

// Get category by ID
export async function getCategoryById(id: number): Promise<ItemCategory | null>

// Admin: Create category
export async function createCategory(category: Omit<ItemCategory, 'id' | 'created_at'>): Promise<ItemCategory>

// Admin: Update category
export async function updateCategory(id: number, updates: Partial<ItemCategory>): Promise<ItemCategory>
```

#### 3. Item Matching Service (`lib/services/item-matching.ts`)

```typescript
export interface MatchSuggestion {
  id: number
  donation_id: number
  request_id: number
  relief_item_id: number
  match_score: number
  quantity_available: number
  quantity_needed: number
  suggested_quantity: number
  status: 'pending' | 'accepted' | 'rejected' | 'expired'
  donation?: Donation
  request?: Request
  relief_item?: ReliefItem
}

export interface MatchCriteria {
  item_match: number // 100 points for exact item match
  geographic_proximity: number // 0-30 points based on distance
  priority_weight: number // 0-20 points based on request priority
  age_weight: number // 0-10 points for older requests
  quantity_fit: number // 0-10 points for quantity alignment
}

// Generate match suggestions for a donation
export async function generateMatchSuggestions(donationId: number): Promise<MatchSuggestion[]>

// Get pending suggestions for a coordinator
export async function getPendingMatches(coordinatorId: string): Promise<MatchSuggestion[]>

// Accept a match suggestion
export async function acceptMatch(suggestionId: number, coordinatorId: string): Promise<Dispatch>

// Reject a match suggestion
export async function rejectMatch(suggestionId: number, coordinatorId: string, reason: string): Promise<void>

// Calculate match score
function calculateMatchScore(donation: Donation, request: Request, item: ReliefItem): number
```

#### 4. Analytics Service (`lib/services/item-analytics.ts`)

```typescript
export interface ItemFlowAnalytics {
  relief_item_id: number
  item_name: string
  category: string
  total_donated: number
  total_requested: number
  total_in_stock: number
  total_dispatched: number
  total_fulfilled: number
  supply_demand_ratio: number
  standard_unit: string
}

export interface CategoryAnalytics {
  category_id: number
  category_name: string
  total_items: number
  total_donated: number
  total_requested: number
  supply_demand_ratio: number
  top_items: ItemFlowAnalytics[]
}

// Get item flow analytics
export async function getItemFlowAnalytics(filters?: {
  relief_item_id?: number
  category_id?: number
  district_id?: number
  ds_division_id?: number
  gs_division_id?: number
  date_from?: string
  date_to?: string
}): Promise<ItemFlowAnalytics[]>

// Get category-level analytics
export async function getCategoryAnalytics(filters?: {
  district_id?: number
  date_from?: string
  date_to?: string
}): Promise<CategoryAnalytics[]>

// Get supply-demand gaps
export async function getSupplyDemandGaps(filters?: {
  district_id?: number
  priority?: 'high' | 'medium' | 'low'
}): Promise<ItemFlowAnalytics[]>

// Get item trends over time
export async function getItemTrends(reliefItemId: number, days: number): Promise<{
  date: string
  donated: number
  requested: number
  dispatched: number
}[]>
```

#### 5. Migration Service (`lib/services/item-migration.ts`)

```typescript
export interface MigrationReport {
  total_items_found: number
  unique_items: number
  mapped_automatically: number
  requires_manual_review: number
  categories_created: number
  items_created: number
  records_migrated: {
    donations: number
    requests: number
    needs: number
    stock: number
    dispatches: number
  }
  unmapped_items: {
    original_text: string
    occurrences: number
    suggested_mapping?: number
  }[]
}

// Analyze existing data
export async function analyzeExistingItems(): Promise<MigrationReport>

// Create catalog from analysis
export async function createCatalogFromAnalysis(report: MigrationReport): Promise<void>

// Migrate records to use catalog
export async function migrateRecordsToCatalog(): Promise<MigrationReport>

// Get unmapped items for manual review
export async function getUnmappedItems(): Promise<{
  original_text: string
  occurrences: number
  table: string
}[]>

// Manually map an item
export async function mapItemManually(originalText: string, reliefItemId: number, table: string): Promise<void>
```

### Frontend Components

#### 1. Item Selector Component (`components/ui/item-selector.tsx`)

```typescript
interface ItemSelectorProps {
  value?: number // relief_item_id
  onChange: (itemId: number, item: ReliefItem) => void
  locale: string
  categoryFilter?: number
  placeholder?: string
  required?: boolean
}

// Features:
// - Searchable dropdown with category filtering
// - Displays item name in selected language
// - Shows standard unit
// - Category icons for visual recognition
// - Keyboard navigation support
// - Mobile-optimized touch targets
```

#### 2. Item Quantity Input (`components/ui/item-quantity-input.tsx`)

```typescript
interface ItemQuantityInputProps {
  reliefItem: ReliefItem
  value: number
  onChange: (quantity: number) => void
  min?: number
  max?: number
  locale: string
}

// Features:
// - Displays standard unit
// - Numeric input with validation
// - Increment/decrement buttons
// - Mobile-friendly large touch targets
```

#### 3. Item Category Filter (`components/ui/item-category-filter.tsx`)

```typescript
interface ItemCategoryFilterProps {
  value?: number
  onChange: (categoryId: number | undefined) => void
  locale: string
  showAll?: boolean
}

// Features:
// - Horizontal scrollable category chips
// - Category icons
// - Active state indication
// - "All" option to clear filter
```

#### 4. Item Analytics Dashboard (`components/analytics/item-analytics-dashboard.tsx`)

```typescript
interface ItemAnalyticsDashboardProps {
  filters?: {
    district_id?: number
    date_from?: string
    date_to?: string
  }
  locale: string
}

// Features:
// - Supply-demand gap visualization
// - Category breakdown charts
// - Item flow Sankey diagram
// - Top requested/donated items
// - Trend graphs
// - Export functionality
```

#### 5. Match Suggestions Panel (`components/coordinator/match-suggestions-panel.tsx`)

```typescript
interface MatchSuggestionsPanelProps {
  coordinatorId: string
  locale: string
}

// Features:
// - List of pending match suggestions
// - Match score visualization
// - Donation and request details
// - Accept/reject actions
// - Geographic proximity indicator
// - Priority badges
```

#### 6. Item Migration Admin Panel (`components/admin/item-migration-panel.tsx`)

```typescript
interface ItemMigrationPanelProps {
  locale: string
}

// Features:
// - Migration progress tracking
// - Unmapped items list
// - Manual mapping interface
// - Migration report download
// - Rollback capability
```

### API Routes

#### Public Routes

- `GET /api/relief-items` - Get all active items
- `GET /api/relief-items/[id]` - Get item by ID
- `GET /api/relief-items/search?q=query&locale=en` - Search items
- `GET /api/item-categories` - Get all active categories
- `GET /api/item-categories/tree` - Get category tree

#### Coordinator Routes

- `GET /api/coordinator/match-suggestions` - Get pending matches
- `POST /api/coordinator/match-suggestions/[id]/accept` - Accept match
- `POST /api/coordinator/match-suggestions/[id]/reject` - Reject match
- `GET /api/coordinator/analytics/items` - Get item analytics

#### Admin Routes

- `POST /api/admin/relief-items` - Create item
- `PUT /api/admin/relief-items/[id]` - Update item
- `DELETE /api/admin/relief-items/[id]` - Deactivate item
- `POST /api/admin/item-categories` - Create category
- `PUT /api/admin/item-categories/[id]` - Update category
- `POST /api/admin/migration/analyze` - Analyze existing data
- `POST /api/admin/migration/execute` - Execute migration
- `GET /api/admin/migration/unmapped` - Get unmapped items
- `POST /api/admin/migration/map` - Manually map item

## Data Models

### TypeScript Interfaces

```typescript
// lib/types/relief-items.ts

export interface ReliefItem {
  id: number
  category_id: number
  name_en: string
  name_si: string
  name_ta: string
  description_en?: string
  description_si?: string
  description_ta?: string
  standard_unit: StandardUnit
  is_active: boolean
  created_by?: string
  created_at: string
  updated_at: string
  category?: ItemCategory
}

export type StandardUnit = 'kg' | 'liters' | 'pieces' | 'boxes' | 'packets' | 'bottles' | 'cans' | 'bags'

export interface ItemCategory {
  id: number
  parent_id?: number
  name_en: string
  name_si: string
  name_ta: string
  icon?: string
  display_order: number
  is_active: boolean
  created_at: string
  parent?: ItemCategory
  children?: ItemCategory[]
}

export interface RequestItem {
  id: number
  request_id: number
  relief_item_id: number
  quantity: number
  created_at: string
  relief_item?: ReliefItem
}

export interface MatchSuggestion {
  id: number
  donation_id: number
  request_id: number
  relief_item_id: number
  match_score: number
  quantity_available: number
  quantity_needed: number
  suggested_quantity: number
  status: 'pending' | 'accepted' | 'rejected' | 'expired'
  created_at: string
  expires_at?: string
  processed_by?: string
  processed_at?: string
  donation?: Donation
  request?: Request
  relief_item?: ReliefItem
}

// Updated existing interfaces

export interface Donation {
  // ... existing fields
  relief_item_id: number
  relief_item?: ReliefItem
  // removed: item_type
}

export interface Need {
  // ... existing fields
  relief_item_id: number
  relief_item?: ReliefItem
  // removed: item_type
}

export interface CollectionPointStock {
  // ... existing fields
  relief_item_id: number
  relief_item?: ReliefItem
  // removed: item_type
}

export interface Dispatch {
  // ... existing fields
  relief_item_id: number
  relief_item?: ReliefItem
  // removed: item_type
}

export interface Request {
  // ... existing fields
  items?: RequestItem[] // replaces items_needed JSON
  // removed: items_needed
}
```

### Validation Schemas

```typescript
// lib/validations/relief-items.ts

export const reliefItemSchema = z.object({
  category_id: z.number().int().positive(),
  name_en: z.string().min(1).max(200),
  name_si: z.string().min(1).max(200),
  name_ta: z.string().min(1).max(200),
  description_en: z.string().max(1000).optional(),
  description_si: z.string().max(1000).optional(),
  description_ta: z.string().max(1000).optional(),
  standard_unit: z.enum(['kg', 'liters', 'pieces', 'boxes', 'packets', 'bottles', 'cans', 'bags']),
})

export const itemCategorySchema = z.object({
  parent_id: z.number().int().positive().optional(),
  name_en: z.string().min(1).max(100),
  name_si: z.string().min(1).max(100),
  name_ta: z.string().min(1).max(100),
  icon: z.string().max(50).optional(),
  display_order: z.number().int().default(0),
})

export const requestItemSchema = z.object({
  relief_item_id: z.number().int().positive(),
  quantity: z.number().int().positive(),
})

// Updated existing schemas

export const donationSchema = z.object({
  // ... existing fields
  relief_item_id: z.number().int().positive('Item selection is required'),
  // removed: item_type
})

export const needSchema = z.object({
  // ... existing fields
  relief_item_id: z.number().int().positive('Item selection is required'),
  // removed: item_type
})

export const dispatchSchema = z.object({
  // ... existing fields
  relief_item_id: z.number().int().positive('Item selection is required'),
  // removed: item_type
})

export const requestSchema = z.object({
  // ... existing fields
  items: z.array(requestItemSchema).min(1, 'At least one item is required'),
  // removed: items_needed
})
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After reviewing all properties from the prework analysis, several redundancies were identified:

**Redundant Patterns:**
- Properties 2.1, 3.1, 4.1, 5.1, 6.1 all test the same validation pattern (requiring active catalog items) across different modules
- Properties 2.2, 3.2 test the same language display logic
- Properties 2.3, 3.3, 4.5, 6.5 test the same unit display logic
- Properties 2.4, 3.4, 4.2, 5.3, 6.2 test the same data structure (storing item IDs)
- Properties 2.5, 3.5, 5.5 test the same name propagation through foreign keys
- Properties 11.1, 11.2, 11.3 can be combined into one property about language field selection

**Consolidated Properties:**
These redundancies will be consolidated into comprehensive properties that validate the behavior across all modules rather than testing the same thing multiple times.

### Correctness Properties

Property 1: Catalog item uniqueness within category
*For any* item category and language (en/si/ta), when creating a new relief item, the system should reject items with duplicate names within the same category
**Validates: Requirements 1.2**

Property 2: Historical reference preservation
*For any* catalog item update, all existing references in donations, requests, needs, stock, and dispatches should remain valid and functional
**Validates: Requirements 1.3**

Property 3: Category hierarchy integrity
*For any* category with a parent_id, the parent category should exist and the relationship should be queryable in both directions
**Validates: Requirements 1.4**

Property 4: Soft delete behavior
*For any* deactivated catalog item, new records should be unable to reference it while existing records should remain accessible
**Validates: Requirements 1.5**

Property 5: Active item validation across modules
*For any* module (donations, requests, needs, stock, dispatches), creating a record with an inactive or non-existent relief_item_id should be rejected
**Validates: Requirements 2.1, 3.1, 4.1, 5.1, 6.1**

Property 6: Language-aware item display
*For any* locale setting (en/si/ta), the system should return item names from the corresponding language field (name_en/name_si/name_ta)
**Validates: Requirements 2.2, 3.2, 11.1, 11.2, 11.3**

Property 7: Language fallback behavior
*For any* item with missing translation in the selected language, the system should fall back to the English name
**Validates: Requirements 11.4**

Property 8: Standard unit association
*For any* relief item, the standard_unit field should be returned with the item data and displayed in all contexts where the item is shown
**Validates: Requirements 2.3, 3.3, 4.5, 6.5**

Property 9: Structured item storage
*For any* new record in donations, requests, needs, stock, or dispatches, the record should store relief_item_id (not free-text) and the foreign key constraint should be enforced
**Validates: Requirements 2.4, 3.4, 4.2, 5.3, 6.2**

Property 10: Request items structured format
*For any* request, the items should be stored in the request_items table with relief_item_id and quantity, not as JSON
**Validates: Requirements 3.4**

Property 11: Item name propagation
*For any* relief item that is renamed, all historical records (donations, requests, dispatches) should display the new name when queried
**Validates: Requirements 2.5, 3.5, 5.5**

Property 12: Stock level grouping by category
*For any* collection point, when querying stock levels, items should be correctly grouped by their category_id
**Validates: Requirements 4.3**

Property 13: Zero-quantity stock retention
*For any* stock record, reducing quantity to zero should not delete the record from the database
**Validates: Requirements 4.4**

Property 14: Dispatch stock validation
*For any* dispatch creation, if the requested quantity exceeds available stock at the collection point, the system should reject the dispatch
**Validates: Requirements 5.2**

Property 15: Dispatch stock adjustment
*For any* successful dispatch creation, the collection point stock for that item should be decremented by the dispatch quantity
**Validates: Requirements 5.4**

Property 16: Need status preservation
*For any* need status update (active/fulfilled/closed), the relief_item_id reference should remain unchanged
**Validates: Requirements 6.4**

Property 17: Migration item creation
*For any* unique item_type value found in existing data, the migration should create a corresponding relief_item entry
**Validates: Requirements 7.2**

Property 18: Migration record updates
*For any* existing record in donations, requests, needs, stock, or dispatches, the migration should set a valid relief_item_id
**Validates: Requirements 7.3**

Property 19: Migration referential integrity
*For any* record after migration, the relief_item_id should reference an existing item in the relief_items table
**Validates: Requirements 7.5**

Property 20: Cross-module analytics aggregation
*For any* relief item, analytics should correctly aggregate quantities from donations, requests, stock, and dispatches tables
**Validates: Requirements 8.1**

Property 21: Supply-demand gap calculation
*For any* relief item, the supply-demand gap should equal (total_donated + total_in_stock) - (total_requested + total_needed)
**Validates: Requirements 8.2**

Property 22: Category-based analytics grouping
*For any* analytics query, items should be correctly grouped by their category_id with accurate aggregate calculations
**Validates: Requirements 8.3**

Property 23: Multilingual export completeness
*For any* data export, each relief item should include name_en, name_si, and name_ta fields
**Validates: Requirements 8.5**

Property 24: Geographic item matching
*For any* approved donation, the system should identify pending requests for the same relief_item_id within the same district
**Validates: Requirements 9.1**

Property 25: Match score calculation
*For any* donation-request pair, the match score should be calculated using item match (100), geographic proximity (0-30), priority (0-20), age (0-10), and quantity fit (0-10)
**Validates: Requirements 9.2**

Property 26: Match ranking and limiting
*For any* donation with more than 5 potential matches, only the top 5 by match_score should be returned in descending order
**Validates: Requirements 9.3**

Property 27: Match acceptance workflow
*For any* accepted match suggestion, the system should create a dispatch record and update the request status to 'in-progress'
**Validates: Requirements 9.4**

Property 28: Priority-based match scoring
*For any* two requests with the same item and location, the high-priority request should receive a higher match score than the low-priority request
**Validates: Requirements 9.5**

Property 29: Multi-language search
*For any* search query, the system should return items where the query matches name_en OR name_si OR name_ta regardless of the selected locale
**Validates: Requirements 11.5**

Property 30: Audit trail creation
*For any* catalog item creation, the system should record created_by (user ID) and created_at (timestamp)
**Validates: Requirements 12.1**

Property 31: Audit trail updates
*For any* catalog item update, the system should create an audit log entry with old_values and new_values
**Validates: Requirements 12.2**

Property 32: Audit trail chronological ordering
*For any* audit log query, entries should be returned in chronological order (oldest to newest or newest to oldest as specified)
**Validates: Requirements 12.5**

## Error Handling

### Validation Errors

**Invalid Item Selection**
- Error: "Selected item is not active or does not exist"
- HTTP Status: 400 Bad Request
- User Action: Select a different item from the active catalog

**Duplicate Item Name**
- Error: "An item with this name already exists in this category"
- HTTP Status: 409 Conflict
- User Action: Choose a different name or category

**Insufficient Stock**
- Error: "Insufficient stock at collection point. Available: X, Requested: Y"
- HTTP Status: 400 Bad Request
- User Action: Reduce dispatch quantity or select different collection point

**Missing Translation**
- Warning: "Item name not available in selected language, showing English"
- HTTP Status: 200 OK (with fallback)
- User Action: None (automatic fallback)

**Migration Conflict**
- Error: "Unable to map item 'X' automatically. Manual review required."
- HTTP Status: 200 OK (partial success)
- User Action: Admin reviews and manually maps unmapped items

### Database Errors

**Foreign Key Violation**
- Error: "Invalid item reference"
- HTTP Status: 400 Bad Request
- Recovery: Validate item exists before creating record

**Unique Constraint Violation**
- Error: "Duplicate entry detected"
- HTTP Status: 409 Conflict
- Recovery: Check for existing record before insert

**Referential Integrity Error**
- Error: "Cannot delete item with existing references"
- HTTP Status: 400 Bad Request
- Recovery: Deactivate item instead of deleting

### Business Logic Errors

**Match Already Processed**
- Error: "This match suggestion has already been accepted or rejected"
- HTTP Status: 409 Conflict
- User Action: Refresh match suggestions list

**Expired Match**
- Error: "This match suggestion has expired"
- HTTP Status: 410 Gone
- User Action: Generate new match suggestions

**Category Hierarchy Cycle**
- Error: "Cannot set parent: would create circular reference"
- HTTP Status: 400 Bad Request
- User Action: Select different parent category

## Testing Strategy

### Unit Testing

**Database Layer Tests**
- Test CRUD operations for relief_items and item_categories
- Test foreign key constraints and cascading behavior
- Test unique constraints for item names within categories
- Test soft delete (is_active flag) behavior
- Test language field queries and fallback logic

**Service Layer Tests**
- Test item matching algorithm with various scenarios
- Test analytics calculations (supply-demand gaps, aggregations)
- Test migration logic with sample data
- Test search functionality across multiple languages
- Test category tree building and traversal

**API Route Tests**
- Test authentication and authorization for admin routes
- Test input validation for all endpoints
- Test error responses for invalid requests
- Test pagination and filtering
- Test locale parameter handling

**Component Tests**
- Test ItemSelector component with different locales
- Test category filtering and search
- Test quantity input with unit display
- Test match suggestions panel rendering
- Test analytics dashboard data visualization

### Property-Based Testing

The property-based tests will use **fast-check** library for TypeScript/JavaScript. Each test should run a minimum of 100 iterations.

**Test Configuration:**
```typescript
import fc from 'fast-check'

// Configure for 100+ iterations
const testConfig = { numRuns: 100 }
```

**Property Test Tagging:**
Each property-based test must include a comment with this format:
```typescript
// Feature: standardized-relief-items, Property X: [property description]
// Validates: Requirements Y.Z
```

### Integration Testing

**End-to-End Workflows**
- Create donation → Generate matches → Accept match → Create dispatch → Update stock
- Create request → Coordinator assigns → Dispatch created → Request fulfilled
- Create items → Migrate data → Verify all references → Generate analytics
- Search items in multiple languages → Select item → Create record → Verify storage

**Real-Time Updates**
- Create item → Verify subscribers receive update
- Update item name → Verify historical records show new name
- Create dispatch → Verify stock update propagates in real-time

**Migration Testing**
- Run migration on copy of production data
- Verify all records mapped correctly
- Verify referential integrity maintained
- Verify analytics work with migrated data
- Test rollback procedure

### Performance Testing

**Query Performance**
- Test item search with 1000+ items
- Test analytics aggregation with 10,000+ records
- Test match generation with 100+ pending requests
- Test category tree loading with deep hierarchies

**Concurrent Operations**
- Test multiple coordinators creating dispatches simultaneously
- Test stock updates under concurrent dispatch creation
- Test match suggestion generation during high donation volume

## Deployment Strategy

### Phase 1: Catalog Setup (Week 1)

1. Deploy database schema changes (new tables only)
2. Deploy admin interface for catalog management
3. Seed initial item categories and common items
4. Train administrators on catalog management
5. No changes to existing functionality

### Phase 2: Migration Preparation (Week 2)

1. Deploy migration analysis tools
2. Run analysis on production data
3. Review and categorize unmapped items
4. Create missing catalog items
5. Prepare manual mapping for edge cases

### Phase 3: Data Migration (Week 3)

1. Create database backup
2. Run migration script in maintenance window
3. Verify referential integrity
4. Test all existing functionality
5. Monitor for issues
6. Rollback capability available

### Phase 4: Application Updates (Week 4)

1. Deploy updated API routes (backward compatible)
2. Deploy new UI components with feature flag
3. Enable for coordinators first (beta testing)
4. Monitor for issues and gather feedback
5. Enable for public users
6. Remove legacy code after stabilization

### Phase 5: Analytics Rollout (Week 5)

1. Deploy analytics service
2. Deploy match suggestion system
3. Enable for pilot coordinators
4. Train coordinators on new features
5. Full rollout after validation

### Rollback Plan

**If issues detected in Phase 3:**
- Restore database from backup
- Revert to previous application version
- Investigate and fix issues
- Retry migration after fixes

**If issues detected in Phase 4:**
- Disable feature flag
- Users continue with legacy functionality
- Fix issues in staging environment
- Re-enable after validation

## Monitoring and Observability

### Metrics to Track

**Catalog Usage**
- Number of active items
- Number of items per category
- Item creation/update frequency
- Deactivation rate

**Data Quality**
- Percentage of records using standardized items
- Number of unmapped items remaining
- Foreign key constraint violations
- Null relief_item_id occurrences

**Match System**
- Match suggestions generated per day
- Match acceptance rate
- Average match score
- Time from donation to match

**Performance**
- Item search response time
- Analytics query duration
- Migration script execution time
- Database query performance

### Alerts

**Critical**
- Foreign key constraint violations
- Migration failures
- Match system errors
- Analytics calculation failures

**Warning**
- High number of unmapped items
- Low match acceptance rate
- Slow query performance
- Increasing deactivation rate

## Security Considerations

### Access Control

**Public Access**
- Read access to active relief items
- Read access to item categories
- Search functionality

**Coordinator Access**
- All public access
- Create/update records with item references
- View match suggestions
- Accept/reject matches
- View analytics for assigned areas

**Admin Access**
- All coordinator access
- Create/update/deactivate catalog items
- Create/update categories
- Run migration scripts
- View audit logs
- Access all analytics

### Data Validation

**Input Sanitization**
- Sanitize all text inputs (item names, descriptions)
- Validate numeric inputs (quantities, IDs)
- Prevent SQL injection through parameterized queries
- Validate locale parameters against whitelist

**Business Rule Enforcement**
- Enforce active item requirement at database level
- Validate stock availability before dispatch
- Prevent circular category references
- Enforce unique constraints

### Audit Trail

**Logged Actions**
- Item creation/update/deactivation
- Category changes
- Migration execution
- Manual item mapping
- Match acceptance/rejection

**Audit Data**
- User ID and timestamp
- Old and new values
- Action type
- IP address (optional)
- User agent (optional)

## Future Enhancements

### Phase 2 Features

**Item Variants**
- Support for item variants (e.g., Rice 1kg, Rice 5kg)
- Variant-specific stock tracking
- Automatic unit conversion

**Smart Categorization**
- ML-based item categorization
- Automatic suggestion of similar items
- Duplicate detection

**Advanced Analytics**
- Predictive demand forecasting
- Seasonal trend analysis
- Geographic distribution heatmaps
- Donor behavior patterns

**Enhanced Matching**
- Multi-item bundle matching
- Partial fulfillment suggestions
- Route optimization for dispatches
- Automated dispatch creation

**Mobile App Features**
- Barcode scanning for items
- Offline item catalog
- Voice search in local languages
- Image-based item recognition

### Integration Opportunities

**External Systems**
- Integration with national disaster management systems
- API for third-party donation platforms
- Export to government reporting systems
- Integration with logistics providers

**Data Sharing**
- Anonymous data sharing with research institutions
- Public API for transparency initiatives
- Real-time dashboards for media
- Integration with social media platforms
