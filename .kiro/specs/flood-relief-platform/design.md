# Design Document

## Overview

The Sri Lanka Flood Relief Transparency Platform is a full-stack web application built on Next.js 14+ with Supabase as the backend infrastructure. The platform provides real-time visibility into flood relief operations across Sri Lanka's administrative hierarchy (District → DS Division → GS Division).

The system architecture follows a "100% Public Read, Controlled Write" model where all relief data is publicly accessible without authentication, while write operations require authenticated coordinator roles. This design ensures maximum transparency while maintaining data integrity through controlled access.

### Key Design Principles

1. **Mobile-First Design**: Primary interface designed for mobile devices, progressively enhanced for larger screens
2. **Public Transparency**: All data is readable by anyone without authentication
3. **Controlled Integrity**: Write operations require authentication and authorization
4. **Real-Time Updates**: Changes propagate instantly to all connected clients
5. **Geographic Hierarchy**: Data organized by District → DS → GS administrative levels
6. **Multi-Language**: Support for Sinhala, Tamil, and English
7. **Offline-Capable**: Core viewing functionality works with intermittent connectivity
8. **Touch-Optimized**: All interactions designed for touch interfaces

## Architecture

### Technology Stack

- **Frontend**: Next.js 14+ (App Router), React 18+, TypeScript
- **UI Framework**: Tailwind CSS (mobile-first), shadcn/ui components (mobile-optimized)
- **Mobile Optimization**:
  - Progressive Web App (PWA) capabilities
  - Touch gesture support
  - Responsive images with next/image
  - Mobile-first CSS with Tailwind breakpoints
  - Viewport meta tags for proper mobile rendering
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **Authentication**: Supabase Auth with email/password
- **Real-Time**: Supabase Realtime (Postgres Changes, Broadcast)
- **File Storage**: Supabase Storage for delivery proof uploads (with camera capture support)
- **Deployment**: Vercel (frontend), Supabase Cloud (backend)

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Public Web   │  │ Coordinator  │  │ Super Admin  │      │
│  │ Interface    │  │ Dashboard    │  │ Panel        │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Next.js Application                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  App Router (Server & Client Components)            │   │
│  │  - Public Pages (/, /district/[id], /gs/[id])       │   │
│  │  - Coordinator Pages (/coordinator/*)                │   │
│  │  - Admin Pages (/admin/*)                            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                   Supabase Backend                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ PostgreSQL   │  │ Supabase     │  │ Supabase     │      │
│  │ Database     │  │ Auth         │  │ Storage      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐                         │
│  │ Supabase     │  │ Row Level    │                         │
│  │ Realtime     │  │ Security     │                         │
│  └──────────────┘  └──────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **Public Read Flow**:
   - Client requests data via Supabase client
   - RLS policies allow SELECT for `anon` role
   - Data returned directly to client
   - Realtime subscriptions broadcast changes

2. **Authenticated Write Flow**:
   - Coordinator authenticates via Supabase Auth
   - JWT token contains user role and permissions
   - RLS policies verify role and assigned areas
   - Write operation executed if authorized
   - Realtime broadcasts change to all subscribers

3. **Unauthenticated Write Flow** (Donations, Requests):
   - Client submits data via public API route
   - Server-side validation
   - Insert with `anon` role (RLS allows specific inserts)
   - Realtime broadcasts change

## Mobile-First Design Philosophy

### Core Mobile-First Principles

The platform is designed with a mobile-first approach, recognizing that most users in Sri Lanka will access the system via mobile devices, often in challenging conditions (poor connectivity, bright sunlight, one-handed use during emergencies).

**Design Priorities**:

1. **Touch-First Interactions**: All UI elements designed for finger/thumb interaction
2. **Vertical Scrolling**: Primary navigation pattern is vertical scroll
3. **Progressive Enhancement**: Core functionality works on basic devices, enhanced features on capable devices
4. **Offline-First**: Critical viewing functionality works without connectivity
5. **Performance**: Optimized for slower networks and less powerful devices
6. **Readability**: Large text, high contrast, works in bright sunlight

### Mobile Layout Patterns

**Bottom Navigation**

- Primary navigation fixed at bottom for thumb reach
- 4-5 main sections maximum
- Active state clearly indicated
- Icons with labels

**Bottom Sheets**

- Forms and detailed views slide up from bottom
- Swipe down to dismiss
- Backdrop dims background
- Handles for drag indication

**Floating Action Buttons (FAB)**

- Primary action always accessible
- Positioned in thumb zone (bottom right for right-handed, bottom left for left-handed)
- Expands to show related actions when needed

**Card-Based Layouts**

- Content organized in cards for easy scanning
- Swipeable cards for actions
- Shadow and spacing for depth
- Tap anywhere on card to open details

**Sticky Headers**

- Context always visible while scrolling
- Back button and title
- Key actions in header
- Collapses on scroll for more content space

### Mobile Breakpoints

Using Tailwind CSS mobile-first breakpoints:

```css
/* Mobile (default): 0-639px */
/* Tablet: 640px-1023px (sm:) */
/* Desktop: 1024px+ (lg:) */
/* Large Desktop: 1280px+ (xl:) */
```

**Design Strategy**:

- Design for 375px width (iPhone SE) as baseline
- Test on 320px for older devices
- Enhance for tablet at 768px
- Full desktop experience at 1024px+

### Touch Targets and Spacing

**Minimum Touch Targets**: 44x44px (Apple HIG) / 48x48px (Material Design)

- Buttons: 48px height minimum
- List items: 56px height minimum
- Form inputs: 48px height minimum
- Icon buttons: 44x44px minimum

**Spacing**:

- Minimum spacing between touch targets: 8px
- Content padding: 16px on mobile, 24px on tablet
- Card spacing: 12px on mobile, 16px on tablet
- Section spacing: 24px on mobile, 32px on tablet

### Typography for Mobile

**Font Sizes**:

- Base text: 16px (never smaller for body text)
- Small text: 14px (metadata, captions)
- Large text: 18-20px (emphasis)
- Headings: 24px (h3), 28px (h2), 32px (h1)
- Display: 36px+ (hero sections)

**Line Height**:

- Body text: 1.5 (24px for 16px text)
- Headings: 1.2-1.3
- Tight: 1.25 (for large display text)

**Font Weight**:

- Regular: 400 (body text)
- Medium: 500 (emphasis, buttons)
- Semibold: 600 (headings)
- Bold: 700 (strong emphasis)

### Color and Contrast for Mobile

**High Contrast**:

- Text on background: minimum 4.5:1 ratio
- Large text: minimum 3:1 ratio
- Works in bright sunlight
- Dark mode support for night use

**Color Palette**:

- Primary: High contrast blue (#0066CC)
- Success: Green (#10B981)
- Warning: Amber (#F59E0B)
- Error: Red (#EF4444)
- Neutral: Gray scale with sufficient contrast

### Mobile Navigation Patterns

**Primary Navigation** (Bottom Tab Bar):

- Home/Dashboard
- Donate
- Track Request
- More/Menu

**Secondary Navigation** (Top Tabs):

- Swipeable tabs for related content
- Indicator shows active tab
- Scrollable if more than 4 tabs

**Hierarchical Navigation**:

- Back button always visible in top left
- Breadcrumbs on tablet/desktop
- Swipe from left edge to go back

### Mobile Forms

**Form Design**:

- One column layout
- Large input fields (48px height)
- Clear labels above inputs
- Inline validation with icons
- Error messages below fields
- Sticky submit button at bottom

**Input Types**:

- Use native mobile inputs (tel, email, number, date)
- Native select pickers
- Native date/time pickers
- Camera input for photos

**Multi-Step Forms**:

- Progress indicator at top
- One question per screen when possible
- Clear "Next" and "Back" buttons
- Auto-save progress

### Mobile Performance

**Loading States**:

- Skeleton screens for content loading
- Shimmer effect for perceived performance
- Progress indicators for long operations
- Optimistic UI updates

**Image Optimization**:

- Responsive images with srcset
- WebP format with fallbacks
- Lazy loading below fold
- Blur placeholder while loading
- Maximum width constraints

**Code Splitting**:

- Route-based code splitting
- Component lazy loading
- Dynamic imports for heavy features
- Prefetch critical routes

### Offline Support

**Service Worker Strategy**:

- Cache static assets
- Cache API responses
- Background sync for submissions
- Offline page for no connectivity

**Offline Functionality**:

- View cached dashboard data
- View cached needs/donations/requests
- Queue donation/request submissions
- Sync when connection restored
- Clear offline indicator

### Mobile Gestures

**Supported Gestures**:

- Tap: Primary action
- Long press: Context menu, selection mode
- Swipe left/right: Navigate, reveal actions
- Swipe up/down: Scroll, refresh, dismiss
- Pinch: Zoom (maps, images)
- Double tap: Quick action (like, zoom)

**Gesture Feedback**:

- Haptic feedback on actions
- Visual feedback (ripple effect)
- Animation for state changes
- Sound feedback (optional, respects system settings)

## Components and Interfaces

### Database Schema

#### Core Tables

**districts**

```sql
- id: bigint (PK)
- name_en: text
- name_si: text
- name_ta: text
- code: text (unique)
- created_at: timestamptz
```

**ds_divisions**

```sql
- id: bigint (PK)
- district_id: bigint (FK → districts)
- name_en: text
- name_si: text
- name_ta: text
- code: text (unique)
- created_at: timestamptz
```

**gs_divisions**

```sql
- id: bigint (PK)
- ds_division_id: bigint (FK → ds_divisions)
- name_en: text
- name_si: text
- name_ta: text
- code: text (unique)
- created_at: timestamptz
```

**needs**

```sql
- id: bigint (PK)
- gs_division_id: bigint (FK → gs_divisions, nullable)
- ds_division_id: bigint (FK → ds_divisions, nullable)
- item_type: text
- quantity_needed: integer
- priority: text (high, medium, low)
- status: text (active, fulfilled, closed)
- created_by: uuid (FK → auth.users)
- created_at: timestamptz
- updated_at: timestamptz
```

**donations**

```sql
- id: bigint (PK)
- gs_division_id: bigint (FK → gs_divisions, nullable)
- collection_point_id: bigint (FK → collection_points, nullable)
- donor_name: text
- donor_contact: text
- donor_organization: text (nullable)
- item_type: text
- quantity: integer
- status: text (pledged, approved, delivered, rejected)
- delivery_proof_url: text (nullable)
- verified_by: uuid (FK → auth.users, nullable)
- created_at: timestamptz
- updated_at: timestamptz
```

**requests**

```sql
- id: bigint (PK)
- gs_division_id: bigint (FK → gs_divisions)
- tracking_code: text (unique)
- display_name: text
- phone: text (nullable)
- address: text
- situation_description: text
- items_needed: jsonb
- status: text (pending, in-progress, fulfilled, closed)
- closure_reason: text (nullable)
- assigned_to: uuid (FK → auth.users, nullable)
- created_at: timestamptz
- updated_at: timestamptz
```

**collection_points**

```sql
- id: bigint (PK)
- name: text
- address: text
- contact_info: text
- operating_hours: text
- latitude: decimal (nullable)
- longitude: decimal (nullable)
- is_active: boolean
- created_by: uuid (FK → auth.users)
- created_at: timestamptz
- updated_at: timestamptz
```

**collection_point_stock**

```sql
- id: bigint (PK)
- collection_point_id: bigint (FK → collection_points)
- item_type: text
- quantity: integer
- updated_at: timestamptz
```

**dispatches**

```sql
- id: bigint (PK)
- collection_point_id: bigint (FK → collection_points)
- gs_division_id: bigint (FK → gs_divisions)
- item_type: text
- quantity: integer
- status: text (in-transit, delivered)
- created_by: uuid (FK → auth.users)
- delivered_by: uuid (FK → auth.users, nullable)
- created_at: timestamptz
- delivered_at: timestamptz (nullable)
```

**coordinator_areas**

```sql
- id: bigint (PK)
- user_id: uuid (FK → auth.users)
- district_id: bigint (FK → districts, nullable)
- ds_division_id: bigint (FK → ds_divisions, nullable)
- gs_division_id: bigint (FK → gs_divisions, nullable)
- created_at: timestamptz
```

**audit_logs**

```sql
- id: bigint (PK)
- user_id: uuid (FK → auth.users)
- action: text
- table_name: text
- record_id: bigint
- old_values: jsonb (nullable)
- new_values: jsonb (nullable)
- created_at: timestamptz
```

#### User Roles

Roles are managed through Supabase Auth with custom claims in JWT:

```typescript
interface UserClaims {
  role: 'super_admin' | 'coordinator' | 'anon'
  assigned_areas?: {
    districts?: string[]
    ds_divisions?: string[]
    gs_divisions?: string[]
  }
}
```

### API Layer

#### Public API Routes (Next.js API Routes)

**POST /api/donations**

- Accept donation submissions without auth
- Validate input data
- Insert into database
- Return donation ID

**POST /api/requests**

- Accept help requests without auth
- Generate unique tracking code
- Validate input data
- Insert into database
- Return tracking code

**GET /api/requests/[trackingCode]**

- Retrieve request status by tracking code
- Public access

**POST /api/delivery-proof**

- Accept delivery proof upload
- Upload to Supabase Storage
- Update donation record
- Return success status

**GET /api/export**

- Generate CSV/JSON export of public data
- Query parameters for filtering
- Return downloadable file

#### Supabase Client Queries

All data queries use Supabase client with RLS policies:

```typescript
// Public read example
const { data: needs } = await supabase
  .from('needs')
  .select('*, gs_divisions(*), ds_divisions(*)')
  .eq('status', 'active')

// Authenticated write example (coordinator)
const { data, error } = await supabase.from('needs').insert({
  gs_division_id: gsId,
  item_type: 'food',
  quantity_needed: 100,
  priority: 'high',
})
```

### Row Level Security Policies

#### Public Read Policies

All tables with public data have SELECT policies for `anon` role:

```sql
-- Example: needs table
CREATE POLICY "Public can view active needs"
ON needs FOR SELECT
TO anon
USING (status = 'active');

-- Example: donations table
CREATE POLICY "Public can view all donations"
ON donations FOR SELECT
TO anon
USING (true);
```

#### Authenticated Write Policies

Coordinators can write to tables in their assigned areas:

```sql
-- Example: needs table
CREATE POLICY "Coordinators can create needs in assigned areas"
ON needs FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM coordinator_areas
    WHERE user_id = auth.uid()
    AND (
      gs_division_id = needs.gs_division_id
      OR ds_division_id = needs.ds_division_id
    )
  )
);

-- Example: donations table
CREATE POLICY "Coordinators can verify donations"
ON donations FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM coordinator_areas ca
    WHERE ca.user_id = auth.uid()
    AND (
      ca.gs_division_id = donations.gs_division_id
      OR EXISTS (
        SELECT 1 FROM collection_points cp
        WHERE cp.id = donations.collection_point_id
        AND EXISTS (
          SELECT 1 FROM gs_divisions gs
          WHERE gs.id = cp.gs_division_id
          AND gs.ds_division_id IN (
            SELECT ds_division_id FROM coordinator_areas
            WHERE user_id = auth.uid()
          )
        )
      )
    )
  )
)
WITH CHECK (
  status IN ('approved', 'rejected')
);
```

#### Unauthenticated Write Policies

Specific tables allow INSERT for `anon` role:

```sql
-- Donations
CREATE POLICY "Anyone can submit donations"
ON donations FOR INSERT
TO anon
WITH CHECK (
  status = 'pledged'
  AND verified_by IS NULL
);

-- Requests
CREATE POLICY "Anyone can submit requests"
ON requests FOR INSERT
TO anon
WITH CHECK (
  status = 'pending'
  AND assigned_to IS NULL
);
```

### Real-Time Subscriptions

#### Postgres Changes

Subscribe to database changes for real-time updates:

```typescript
// Subscribe to needs changes
const needsChannel = supabase
  .channel('needs-changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'needs',
    },
    (payload) => {
      // Update UI with new data
      handleNeedsChange(payload)
    }
  )
  .subscribe()

// Subscribe to donations for specific GS division
const donationsChannel = supabase
  .channel(`donations-gs-${gsId}`)
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'donations',
      filter: `gs_division_id=eq.${gsId}`,
    },
    (payload) => {
      handleDonationChange(payload)
    }
  )
  .subscribe()
```

### Frontend Components

All components follow mobile-first design principles with these core patterns:

- Touch targets minimum 44x44px
- Bottom navigation for primary actions
- Swipe gestures for common actions
- Pull-to-refresh for data updates
- Skeleton loaders for perceived performance
- Optimistic UI updates
- Sticky headers for context retention
- Bottom sheets for forms and actions
- Card-based layouts for content
- Large, readable typography (minimum 16px base)

#### Public Components

**DashboardMap** (Mobile-First)

- Full-screen map on mobile with bottom sheet for statistics
- Touch-optimized zoom and pan controls
- Tap districts to navigate
- Swipe up bottom sheet for detailed statistics
- Floating action button for quick actions
- Responsive: Desktop shows side panel with statistics

**DistrictView** (Mobile-First)

- Vertical scrolling card list of DS divisions
- Sticky header with district name and back button
- Pull-to-refresh for updates
- Tap cards to navigate to DS division
- Bottom navigation for filtering
- Responsive: Desktop shows grid layout with filters sidebar

**GSDivisionView** (Mobile-First)

- Tabbed interface (Needs, Donations, Requests, Collection Points, Dispatches)
- Swipe between tabs
- Sticky header with GS division name
- Pull-to-refresh on each tab
- Floating action button for quick donation/request
- Card-based content display
- Responsive: Desktop shows multi-column layout

**DonationForm** (Mobile-First)

- Bottom sheet modal on mobile
- Large touch-friendly form inputs
- Native mobile select pickers
- Camera integration for future proof upload
- Step-by-step wizard on mobile (3 steps: Location → Details → Items)
- Progress indicator at top
- Sticky bottom action bar with "Submit" button
- Auto-save to local storage
- Responsive: Desktop shows single-page form

**RequestForm** (Mobile-First)

- Bottom sheet modal on mobile
- Step-by-step wizard (4 steps: Location → Contact → Situation → Items)
- Large text areas with character count
- Native mobile inputs (tel for phone)
- Sticky bottom action bar
- Success screen with large tracking code display
- Copy-to-clipboard button
- Share tracking code via native share API
- Responsive: Desktop shows single-page form

**RequestTracker** (Mobile-First)

- Full-screen search interface
- Large input field for tracking code
- Scan QR code option (future enhancement)
- Recent tracking codes list
- Status timeline with visual indicators
- Pull-to-refresh for status updates
- Share status button
- Responsive: Desktop shows centered card layout

#### Coordinator Components

**NeedManagement** (Mobile-First)

- List view with swipe actions (edit, delete)
- Floating action button to create need
- Bottom sheet for create/edit forms
- Filter chips at top (scrollable horizontally)
- Pull-to-refresh
- Bulk actions via long-press selection
- Responsive: Desktop shows table with inline editing

**DonationVerification** (Mobile-First)

- Card-based list of pending donations
- Swipe right to approve, left to reject
- Tap card for full details in bottom sheet
- Image viewer for delivery proof (pinch-to-zoom)
- Quick action buttons at bottom of detail view
- Filter tabs at top (Pending, Approved, Rejected)
- Responsive: Desktop shows split view with list and detail panel

**CollectionPointManagement** (Mobile-First)

- Map view with collection point markers
- Tap marker for bottom sheet with details
- Stock levels shown as progress bars
- Swipe up for full stock management
- Floating action button to add collection point
- Quick stock adjustment with +/- buttons
- Responsive: Desktop shows map with side panel

**DispatchManagement** (Mobile-First)

- Timeline view of dispatches
- Status badges (In-Transit, Delivered)
- Swipe actions for status updates
- Bottom sheet for creating dispatch
- Map view showing dispatch routes
- Filter by status with chips
- Responsive: Desktop shows table with map overlay

**RequestManagement** (Mobile-First)

- Card list with status color coding
- Swipe actions for status updates
- Tap for full details in bottom sheet
- Add notes with voice input support
- Filter by status and area
- Pull-to-refresh
- Responsive: Desktop shows split view

#### Admin Components

**CoordinatorManagement** (Mobile-First)

- List of coordinators with avatar and status
- Swipe to deactivate
- Tap for full profile in bottom sheet
- Floating action button to add coordinator
- Area assignment with searchable multi-select
- Responsive: Desktop shows table with inline editing

**AuditLogViewer** (Mobile-First)

- Timeline view of actions
- Infinite scroll loading
- Filter bottom sheet with date picker
- Expandable cards for details
- Export button in header
- Search bar at top
- Responsive: Desktop shows table with advanced filters

### Mobile-Specific Features

**Progressive Web App (PWA)**

- Installable on home screen
- Offline viewing of cached data
- Background sync for pending submissions
- Push notifications for coordinators (future)
- App-like navigation and transitions

**Touch Gestures**

- Swipe to navigate between tabs
- Pull-to-refresh on all list views
- Swipe actions on list items
- Pinch-to-zoom on maps and images
- Long-press for context menus

**Native Mobile Features**

- Camera access for delivery proof
- Geolocation for collection points
- Native share API for tracking codes
- Haptic feedback for actions
- Native date/time pickers

**Performance Optimizations**

- Image lazy loading with blur placeholders
- Virtual scrolling for long lists
- Route prefetching
- Optimistic UI updates
- Service worker caching
- Reduced motion support for accessibility

## Data Models

### TypeScript Interfaces

```typescript
interface District {
  id: number
  name_en: string
  name_si: string
  name_ta: string
  code: string
  created_at: string
}

interface DSDivision {
  id: number
  district_id: number
  name_en: string
  name_si: string
  name_ta: string
  code: string
  created_at: string
  district?: District
}

interface GSDivision {
  id: number
  ds_division_id: number
  name_en: string
  name_si: string
  name_ta: string
  code: string
  created_at: string
  ds_division?: DSDivision
}

interface Need {
  id: number
  gs_division_id?: number
  ds_division_id?: number
  item_type: string
  quantity_needed: number
  priority: 'high' | 'medium' | 'low'
  status: 'active' | 'fulfilled' | 'closed'
  created_by: string
  created_at: string
  updated_at: string
  gs_division?: GSDivision
  ds_division?: DSDivision
}

interface Donation {
  id: number
  gs_division_id?: number
  collection_point_id?: number
  donor_name: string
  donor_contact: string
  donor_organization?: string
  item_type: string
  quantity: number
  status: 'pledged' | 'approved' | 'delivered' | 'rejected'
  delivery_proof_url?: string
  verified_by?: string
  created_at: string
  updated_at: string
  gs_division?: GSDivision
  collection_point?: CollectionPoint
}

interface Request {
  id: number
  gs_division_id: number
  tracking_code: string
  display_name: string
  phone?: string
  address: string
  situation_description: string
  items_needed: Record<string, number>
  status: 'pending' | 'in-progress' | 'fulfilled' | 'closed'
  closure_reason?: string
  assigned_to?: string
  created_at: string
  updated_at: string
  gs_division?: GSDivision
}

interface CollectionPoint {
  id: number
  name: string
  address: string
  contact_info: string
  operating_hours: string
  latitude?: number
  longitude?: number
  is_active: boolean
  created_by: string
  created_at: string
  updated_at: string
}

interface CollectionPointStock {
  id: number
  collection_point_id: number
  item_type: string
  quantity: number
  updated_at: string
  collection_point?: CollectionPoint
}

interface Dispatch {
  id: number
  collection_point_id: number
  gs_division_id: number
  item_type: string
  quantity: number
  status: 'in-transit' | 'delivered'
  created_by: string
  delivered_by?: string
  created_at: string
  delivered_at?: string
  collection_point?: CollectionPoint
  gs_division?: GSDivision
}

interface CoordinatorArea {
  id: number
  user_id: string
  district_id?: number
  ds_division_id?: number
  gs_division_id?: number
  created_at: string
}

interface AuditLog {
  id: number
  user_id: string
  action: string
  table_name: string
  record_id: number
  old_values?: Record<string, any>
  new_values?: Record<string, any>
  created_at: string
}
```

### Validation Schemas

Using Zod for runtime validation:

```typescript
import { z } from 'zod'

const donationSchema = z
  .object({
    gs_division_id: z.number().optional(),
    collection_point_id: z.number().optional(),
    donor_name: z.string().min(1).max(200),
    donor_contact: z.string().min(1).max(50),
    donor_organization: z.string().max(200).optional(),
    item_type: z.string().min(1).max(100),
    quantity: z.number().int().positive(),
  })
  .refine((data) => data.gs_division_id || data.collection_point_id, {
    message: 'Either gs_division_id or collection_point_id must be provided',
  })

const requestSchema = z.object({
  gs_division_id: z.number().int().positive(),
  display_name: z.string().min(1).max(200),
  phone: z.string().max(50).optional(),
  address: z.string().min(1).max(500),
  situation_description: z.string().min(1).max(2000),
  items_needed: z.record(z.string(), z.number().int().positive()),
})

const needSchema = z
  .object({
    gs_division_id: z.number().int().positive().optional(),
    ds_division_id: z.number().int().positive().optional(),
    item_type: z.string().min(1).max(100),
    quantity_needed: z.number().int().positive(),
    priority: z.enum(['high', 'medium', 'low']),
  })
  .refine((data) => data.gs_division_id || data.ds_division_id, {
    message: 'Either gs_division_id or ds_division_id must be provided',
  })
```

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated to avoid redundancy:

- Properties 1.2, 1.3, 2.3, and 2.5 all test hierarchical data retrieval and can be combined into a single comprehensive property about geographic hierarchy navigation
- Properties 3.5, 4.4, 6.4, 7.3, 8.5, 9.4, 10.4, 11.3, 11.4, and 11.5 all test real-time updates and can be consolidated into properties about real-time propagation
- Properties about status transitions (3.4, 8.3, 9.2, 9.3, 8.4) can be grouped by entity type

### Data Retrieval and Navigation Properties

**Property 1: Geographic hierarchy completeness**
_For any_ district, DS division, or GS division, querying its children should return all child entities that reference it as a parent
**Validates: Requirements 1.2, 1.3, 2.3, 2.5**

**Property 2: GS division data completeness**
_For any_ GS division, viewing it should return all associated needs, requests, donations, collection points, and dispatches
**Validates: Requirements 1.4**

**Property 3: Data export completeness**
_For any_ export request, the generated file should contain all public records of needs, requests, donations, collection points, and dispatches with timestamps
**Validates: Requirements 1.5, 14.2, 14.3, 14.4**

**Property 4: Dashboard aggregation accuracy**
_For any_ set of needs, donations, and requests, the dashboard aggregate statistics should equal the sum of individual records
**Validates: Requirements 15.1**

### Donation Properties

**Property 5: Donation creation with pledged status**
_For any_ valid donation submission, the created record should have status "pledged" and no verified_by value
**Validates: Requirements 3.2, 3.4**

**Property 6: Delivery proof association**
_For any_ delivery proof upload with a valid donation ID, the donation record should be updated with the proof URL
**Validates: Requirements 4.1, 4.2**

**Property 7: Delivery proof triggers delivered status**
_For any_ donation, when delivery proof is successfully uploaded, the status should transition to "delivered"
**Validates: Requirements 4.3**

**Property 8: Donation verification status transitions**
_For any_ donation in "pledged" status, a coordinator approval should transition it to "approved" and a rejection should transition it to "rejected" with a reason
**Validates: Requirements 9.2, 9.3**

**Property 9: Donation filtering by status**
_For any_ query for pending donations, only donations with status "pledged" should be returned
**Validates: Requirements 9.1**

### Request Properties

**Property 10: Request tracking code uniqueness**
_For any_ two requests, their tracking codes should be different
**Validates: Requirements 5.3**

**Property 11: Request tracking code retrieval**
_For any_ valid tracking code, querying by that code should return exactly one request with its current status
**Validates: Requirements 5.5**

**Property 12: Request status transitions**
_For any_ request, status updates should only accept values from the set {"pending", "in-progress", "fulfilled", "closed"}
**Validates: Requirements 10.2**

**Property 13: Request closure requires reason**
_For any_ request being closed, the closure_reason field must be non-empty
**Validates: Requirements 10.5**

**Property 14: Request notes include metadata**
_For any_ note added to a request, it should be stored with a timestamp and the coordinator's user ID
**Validates: Requirements 10.3**

### Need Properties

**Property 15: Need creation requires authentication**
_For any_ need creation attempt without authentication, the operation should fail with an authentication error
**Validates: Requirements 6.1, 13.5**

**Property 16: Need updates modify records**
_For any_ need update with valid data, the record should reflect the new values
**Validates: Requirements 6.3**

**Property 17: Need deletion removes from public view**
_For any_ deleted need, subsequent queries should not return that need
**Validates: Requirements 6.5**

### Collection Point and Dispatch Properties

**Property 18: Stock reduction on dispatch**
_For any_ dispatch created from a collection point, the collection point's stock for the dispatched item should decrease by the dispatch quantity
**Validates: Requirements 8.2**

**Property 19: Dispatch initial status**
_For any_ newly created dispatch, the status should be "in-transit"
**Validates: Requirements 8.3**

**Property 20: Dispatch status transition to delivered**
_For any_ dispatch marked as delivered by a coordinator, the status should change to "delivered" and delivered_at timestamp should be set
**Validates: Requirements 8.4**

**Property 21: Stock non-negativity**
_For any_ collection point stock update, the resulting quantity should be greater than or equal to zero
**Validates: Requirements 17.2**

**Property 22: Sufficient stock for dispatch**
_For any_ dispatch creation, the collection point must have stock quantity greater than or equal to the dispatch quantity for that item type
**Validates: Requirements 17.1**

**Property 23: Collection point deactivation**
_For any_ collection point deactivated by a coordinator, the is_active flag should be set to false
**Validates: Requirements 7.5**

### Authorization Properties

**Property 24: Coordinator area-based access**
_For any_ coordinator viewing requests, only requests from their assigned geographic areas should be returned
**Validates: Requirements 10.1**

**Property 25: Coordinator authentication requirement**
_For any_ authenticated coordinator, their JWT should contain role "coordinator" and assigned_areas claim
**Validates: Requirements 13.3**

**Property 26: Account deactivation revokes access**
_For any_ deactivated coordinator account, subsequent authentication attempts should fail
**Validates: Requirements 13.4**

### Real-Time Update Properties

**Property 27: Real-time propagation on data changes**
_For any_ data change (insert, update, delete) on public tables, all subscribed clients should receive the change notification within 2 seconds
**Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5, 3.5, 4.4, 6.4, 7.3, 8.5, 9.4, 10.4**

**Property 28: Real-time subscription without page refresh**
_For any_ client with an active subscription, data updates should appear without requiring a page reload
**Validates: Requirements 11.2**

### Multi-Language Properties

**Property 29: Language selection updates UI**
_For any_ language selection (Sinhala, Tamil, English), all system interface text should be displayed in the selected language
**Validates: Requirements 12.2**

**Property 30: Language preference persistence**
_For any_ language selection, subsequent visits should use the same language preference
**Validates: Requirements 12.3**

**Property 31: User content language preservation**
_For any_ user-generated content, it should be displayed in the language it was originally submitted
**Validates: Requirements 12.4**

### Data Integrity Properties

**Property 32: Delivered status requires proof**
_For any_ donation with status "delivered", the delivery_proof_url field must be non-null
**Validates: Requirements 17.3**

**Property 33: Validation error handling**
_For any_ invalid data submission, the operation should fail with a clear error message and no data should be modified
**Validates: Requirements 17.5, 20.2**

### Audit Properties

**Property 34: Write operations create audit logs**
_For any_ coordinator write operation, an audit log entry should be created with timestamp, user_id, action, table_name, and record_id
**Validates: Requirements 18.1**

**Property 35: Audit logs capture value changes**
_For any_ update operation, the audit log should include both old_values and new_values
**Validates: Requirements 18.3**

**Property 36: Audit log queryability**
_For any_ audit log query with filters, only matching log entries should be returned
**Validates: Requirements 18.2**

### Performance Properties

**Property 37: Dashboard load time**
_For any_ national dashboard load on a 3G connection, initial content should be displayed within 3 seconds
**Validates: Requirements 19.1**

**Property 38: Navigation performance**
_For any_ navigation between views, the transition should complete within 1 second
**Validates: Requirements 19.2**

**Property 39: Donation submission performance**
_For any_ donation submission, the operation should complete within 2 seconds
**Validates: Requirements 19.3**

**Property 40: List rendering performance**
_For any_ list of 100 records, rendering should complete within 1 second
**Validates: Requirements 19.4**

**Property 41: Export generation performance**
_For any_ dataset under 10,000 records, export file generation should complete within 5 seconds
**Validates: Requirements 14.5**

## Error Handling

### Client-Side Error Handling

**Network Errors**

- Detect network connectivity issues
- Display user-friendly messages
- Implement retry logic with exponential backoff
- Cache data for offline viewing when possible

**Validation Errors**

- Validate input on client before submission
- Highlight invalid fields with specific error messages
- Prevent submission until validation passes
- Use Zod schemas for consistent validation

**File Upload Errors**

- Validate file type and size before upload
- Show progress indicators
- Handle upload failures with retry option
- Display specific error messages (file too large, invalid type, etc.)

**Real-Time Connection Errors**

- Detect WebSocket disconnections
- Attempt automatic reconnection
- Show connection status indicator
- Queue updates during disconnection

### Server-Side Error Handling

**Database Errors**

- Catch and log all database errors
- Return generic error messages to clients
- Log detailed error information for debugging
- Implement database connection pooling and retry logic

**Authentication Errors**

- Return 401 for unauthenticated requests
- Return 403 for unauthorized requests
- Clear invalid tokens from client
- Redirect to login page when appropriate

**Authorization Errors**

- Verify user permissions before operations
- Return 403 with clear error message
- Log authorization failures for audit

**Validation Errors**

- Validate all inputs on server
- Return 400 with field-specific error messages
- Use Zod schemas for validation
- Sanitize error messages before returning to client

**Rate Limiting**

- Implement rate limiting on public endpoints
- Return 429 when rate limit exceeded
- Include retry-after header
- Log rate limit violations

### Error Logging

**Client-Side Logging**

- Log errors to console in development
- Send critical errors to error tracking service (e.g., Sentry)
- Include user context and stack traces
- Respect user privacy in logs

**Server-Side Logging**

- Log all errors with timestamps
- Include request context (user, endpoint, parameters)
- Use structured logging format
- Store logs in centralized logging service

### Error Recovery

**Optimistic Updates**

- Update UI optimistically for better UX
- Rollback on error
- Show error message and allow retry
- Maintain consistency between client and server state

**Transaction Rollback**

- Use database transactions for multi-step operations
- Rollback on any step failure
- Ensure data consistency
- Log rollback events

**Graceful Degradation**

- Continue functioning with reduced features on errors
- Show cached data when real-time updates fail
- Allow read operations when write operations fail
- Provide clear feedback about degraded functionality

## Testing Strategy

### Unit Testing

**Framework**: Vitest for unit tests

**Coverage Areas**:

- Utility functions (validation, formatting, calculations)
- Data transformation functions
- Business logic functions
- Component logic (hooks, state management)

**Example Unit Tests**:

- Tracking code generation produces unique codes
- Validation schemas correctly validate/reject inputs
- Date formatting functions handle edge cases
- Aggregate calculation functions produce correct sums

### Property-Based Testing

**Framework**: fast-check for JavaScript/TypeScript property-based testing

**Configuration**: Each property test should run a minimum of 100 iterations

**Test Tagging**: Each property-based test must include a comment with the format:

```typescript
// Feature: flood-relief-platform, Property X: [property description]
```

**Coverage Areas**:

- Data retrieval and filtering operations
- State transitions and status changes
- Real-time update propagation
- Authorization and access control
- Data integrity constraints
- Performance requirements

**Generator Strategies**:

- Create smart generators that produce valid domain data
- Generate geographic hierarchies with proper parent-child relationships
- Generate donations with valid status transitions
- Generate requests with valid tracking codes
- Generate dispatches with sufficient stock
- Generate concurrent operations to test race conditions

**Example Property Tests**:

```typescript
// Feature: flood-relief-platform, Property 1: Geographic hierarchy completeness
test('all DS divisions for a district are returned', () => {
  fc.assert(
    fc.asyncProperty(
      fc.record({
        district: districtGenerator(),
        dsDivisions: fc.array(dsDivisionGenerator(), { minLength: 1 }),
      }),
      async ({ district, dsDivisions }) => {
        // Setup: Insert district and DS divisions
        await insertDistrict(district)
        await Promise.all(
          dsDivisions.map((ds) =>
            insertDSDivision({ ...ds, district_id: district.id })
          )
        )

        // Query DS divisions for district
        const result = await getDSDivisionsForDistrict(district.id)

        // Verify all DS divisions are returned
        expect(result).toHaveLength(dsDivisions.length)
        expect(result.map((ds) => ds.id).sort()).toEqual(
          dsDivisions.map((ds) => ds.id).sort()
        )
      }
    ),
    { numRuns: 100 }
  )
})

// Feature: flood-relief-platform, Property 18: Stock reduction on dispatch
test('dispatch reduces collection point stock', () => {
  fc.assert(
    fc.asyncProperty(
      fc.record({
        collectionPoint: collectionPointGenerator(),
        itemType: fc.string(),
        initialStock: fc.integer({ min: 100, max: 1000 }),
        dispatchQuantity: fc.integer({ min: 1, max: 99 }),
      }),
      async ({ collectionPoint, itemType, initialStock, dispatchQuantity }) => {
        // Setup: Create collection point with stock
        await insertCollectionPoint(collectionPoint)
        await updateStock(collectionPoint.id, itemType, initialStock)

        // Create dispatch
        await createDispatch({
          collection_point_id: collectionPoint.id,
          item_type: itemType,
          quantity: dispatchQuantity,
        })

        // Verify stock reduced
        const stock = await getStock(collectionPoint.id, itemType)
        expect(stock.quantity).toBe(initialStock - dispatchQuantity)
      }
    ),
    { numRuns: 100 }
  )
})
```

### Integration Testing

**Framework**: Playwright for end-to-end testing

**Coverage Areas**:

- Complete user flows (donation submission, request tracking)
- Authentication and authorization flows
- Real-time update propagation
- File upload functionality
- Multi-language switching
- Mobile responsive behavior

**Example Integration Tests**:

- Public user can submit donation and receive confirmation
- Coordinator can log in and verify donations in assigned area
- Real-time updates appear on dashboard when data changes
- Request tracking code retrieves correct request status
- Language switching updates all UI text

### Performance Testing

**Tools**: Lighthouse, WebPageTest, k6 for load testing

**Metrics**:

- Page load time (target: < 3s on 3G)
- Time to Interactive (target: < 5s)
- First Contentful Paint (target: < 1.5s)
- API response time (target: < 2s)
- Real-time update latency (target: < 2s)

**Load Testing Scenarios**:

- 1000 concurrent users viewing dashboard
- 100 donations submitted per minute
- 50 coordinators performing write operations simultaneously
- Real-time updates to 1000 connected clients

### Security Testing

**Areas**:

- RLS policy enforcement
- Authentication bypass attempts
- Authorization boundary testing
- SQL injection prevention
- XSS prevention
- CSRF protection
- File upload security

**Tools**:

- Manual security testing
- Supabase RLS policy testing
- OWASP ZAP for vulnerability scanning

### Mobile Testing

**Devices**: Test on real devices and emulators

- iOS: iPhone SE, iPhone 14, iPhone 14 Pro Max
- Android: Samsung Galaxy S21, Pixel 6, budget devices
- Tablets: iPad, Android tablets

**Mobile-Specific Tests**:

- Touch target sizes (minimum 44x44px)
- Gesture interactions (swipe, pinch, long-press)
- Orientation changes (portrait/landscape)
- Keyboard behavior and input focus
- Camera integration
- Native share functionality
- PWA installation and offline functionality
- Performance on 3G/4G networks
- Battery usage
- Different screen sizes and resolutions

**Tools**:

- Chrome DevTools device emulation
- BrowserStack for real device testing
- Lighthouse mobile audit
- WebPageTest mobile testing

### Accessibility Testing

**Standards**: WCAG 2.1 Level AA compliance

**Tools**: axe DevTools, Lighthouse accessibility audit

**Coverage**:

- Touch target sizes for motor impairments
- Screen reader compatibility (VoiceOver, TalkBack)
- Color contrast ratios (especially in bright sunlight)
- Focus management for keyboard and screen reader users
- ARIA labels and roles
- Form accessibility with proper labels
- Reduced motion support
- Text scaling support (up to 200%)
- One-handed operation support

## Deployment Strategy

### Development Environment

- Local development with Supabase CLI
- Local PostgreSQL database
- Hot module reloading for rapid development
- Environment variables in `.env.local`

### Staging Environment

- Deployed on Vercel preview deployments
- Supabase staging project
- Automated deployment on PR creation
- Integration tests run on staging

### Production Environment

- Deployed on Vercel production
- Supabase production project
- Automated deployment on main branch merge
- Database migrations applied automatically
- Monitoring and alerting enabled

### Database Migrations

- Use Supabase migrations for schema changes
- Version controlled in `supabase/migrations/`
- Applied automatically on deployment
- Rollback strategy for failed migrations

### Monitoring and Observability

**Application Monitoring**:

- Vercel Analytics for performance metrics
- Error tracking with Sentry
- Custom logging for critical operations

**Database Monitoring**:

- Supabase dashboard for query performance
- Connection pool monitoring
- Slow query logging

**Real-Time Monitoring**:

- WebSocket connection metrics
- Message throughput and latency
- Subscription count and health

**Alerts**:

- Error rate threshold alerts
- Performance degradation alerts
- Database connection issues
- Real-time service disruptions

## Security Considerations

### Authentication Security

- Passwords hashed with bcrypt via Supabase Auth
- JWT tokens with short expiration (1 hour)
- Refresh tokens for session management
- Secure token storage (httpOnly cookies)

### Authorization Security

- Row Level Security policies on all tables
- Role-based access control via JWT claims
- Geographic area-based authorization for coordinators
- Audit logging for all write operations

### Data Security

- All data encrypted in transit (HTTPS/WSS)
- Database encryption at rest via Supabase
- Sensitive data (phone numbers) stored securely
- No PII in client-side logs

### File Upload Security

- File type validation (images and documents only)
- File size limits (max 10MB)
- Virus scanning on uploads
- Secure storage in Supabase Storage
- Signed URLs for file access

### API Security

- Rate limiting on public endpoints
- Input validation and sanitization
- CORS configuration
- CSRF protection
- SQL injection prevention via parameterized queries

### Infrastructure Security

- Regular security updates
- Dependency vulnerability scanning
- Secrets management via environment variables
- No hardcoded credentials
- Principle of least privilege for service accounts

## Scalability Considerations

### Database Scalability

- Proper indexing on frequently queried columns
- Connection pooling via Supabase
- Read replicas for read-heavy operations
- Partitioning for large tables (audit logs)
- Query optimization and monitoring

### Real-Time Scalability

- Supabase Realtime handles connection scaling
- Channel-based subscriptions for efficient filtering
- Broadcast for high-throughput scenarios
- Connection limits and rate limiting

### Frontend Scalability

- Code splitting and lazy loading
- Image optimization and lazy loading
- CDN for static assets via Vercel
- Caching strategies (SWR, React Query)
- Virtual scrolling for large lists

### Storage Scalability

- Supabase Storage handles file scaling
- CDN for file delivery
- Image optimization and resizing
- Cleanup of old/unused files

## Future Enhancements

### Phase 2 Features

- SMS notifications for request updates
- Mobile apps (iOS/Android)
- Advanced analytics and reporting
- Predictive needs analysis using ML
- Integration with government systems
- Volunteer coordination module

### Technical Improvements

- GraphQL API for more efficient queries
- Offline-first architecture with sync
- Advanced caching strategies
- Microservices for specific domains
- Event sourcing for audit trail
- CQRS pattern for read/write separation
