# Implementation Plan

- [ ] 1. Project Setup and Infrastructure
  - Initialize Next.js 14+ project with TypeScript and App Router
  - Configure Tailwind CSS with mobile-first breakpoints
  - Set up Supabase project and local development environment
  - Configure environment variables and secrets
  - Set up ESLint, Prettier, and TypeScript strict mode
  - Install and configure shadcn/ui components
  - Set up PWA configuration with next-pwa
  - _Requirements: All_

- [x] 2. Database Schema and Migrations
  - [x] 2.1 Create geographic hierarchy tables
    - Create districts, ds_divisions, gs_divisions tables with multi-language fields
    - Add indexes on code fields and foreign keys
    - Seed initial geographic data for Sri Lanka
    - _Requirements: 1.2, 1.3, 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 2.2 Create core operational tables
    - Create needs, donations, requests tables
    - Create collection_points, collection_point_stock, dispatches tables
    - Add appropriate indexes and constraints
    - _Requirements: 3.1-3.5, 4.1-4.5, 5.1-5.5, 6.1-6.5, 7.1-7.5, 8.1-8.5_

  - [x] 2.3 Create authentication and authorization tables
    - Create coordinator_areas table
    - Create audit_logs table
    - Set up Supabase Auth configuration
    - _Requirements: 13.1-13.5, 18.1-18.5_

  - [x] 2.4 Implement Row Level Security policies
    - Create public read policies for all public tables
    - Create authenticated write policies for coordinators
    - Create unauthenticated write policies for donations and requests
    - Create area-based authorization policies
    - Test RLS policies with different roles
    - _Requirements: 1.1, 6.1, 10.1, 13.3, 13.5_

  - [ ]\* 2.5 Write property test for geographic hierarchy
    - **Property 1: Geographic hierarchy completeness**
    - **Validates: Requirements 1.2, 1.3, 2.3, 2.5**

  - [ ]\* 2.6 Write property test for RLS policies
    - **Property 15: Need creation requires authentication**
    - **Property 24: Coordinator area-based access**
    - **Validates: Requirements 6.1, 10.1, 13.5**

- [x] 3. Supabase Client and API Layer
  - [x] 3.1 Set up Supabase client configuration
    - Create Supabase client for server components
    - Create Supabase client for client components
    - Create Supabase client for API routes
    - Configure authentication helpers
    - _Requirements: All_

  - [x] 3.2 Create database query functions
    - Create functions for geographic hierarchy queries
    - Create functions for needs, donations, requests queries
    - Create functions for collection points and dispatches queries
    - Implement filtering and pagination
    - _Requirements: 1.2-1.5, 2.1-2.5_

  - [x] 3.3 Create API routes for public submissions
    - POST /api/donations - accept donation submissions
    - POST /api/requests - accept help requests
    - GET /api/requests/[trackingCode] - retrieve request status
    - POST /api/delivery-proof - handle file uploads
    - Implement validation with Zod schemas
    - _Requirements: 3.1-3.5, 4.1-4.5, 5.1-5.5_

  - [ ]\* 3.4 Write property tests for data retrieval
    - **Property 2: GS division data completeness**
    - **Property 3: Data export completeness**
    - **Validates: Requirements 1.4, 1.5, 14.2, 14.3, 14.4**

  - [ ]\* 3.5 Write property tests for donation submission
    - **Property 5: Donation creation with pledged status**
    - **Property 10: Request tracking code uniqueness**
    - **Validates: Requirements 3.2, 3.4, 5.3**

- [x] 4. Mobile-First UI Foundation
  - [x] 4.1 Create mobile layout components
    - Create MobileLayout with bottom navigation
    - Create BottomSheet component
    - Create FloatingActionButton component
    - Create StickyHeader component
    - Create Card component with swipe actions
    - _Requirements: 16.1-16.5_

  - [x] 4.2 Implement touch gesture handlers
    - Create swipe gesture hook
    - Create long-press gesture hook
    - Create pull-to-refresh component
    - Add haptic feedback utilities
    - _Requirements: 16.3_

  - [x] 4.3 Set up responsive image handling
    - Configure next/image for responsive images
    - Create image optimization utilities
    - Implement lazy loading with blur placeholders
    - _Requirements: 19.1, 19.4_

  - [x] 4.4 Create loading and error states
    - Create skeleton loader components
    - Create error boundary components
    - Create offline indicator component
    - Create toast notification system
    - _Requirements: 20.1-20.5_

  - [ ]\* 4.5 Write unit tests for UI components
    - Test gesture handlers
    - Test responsive behavior
    - Test loading states
    - _Requirements: 16.1-16.5_

- [x] 5. Multi-Language Support
  - [x] 5.1 Set up i18n infrastructure
    - Install and configure next-intl or similar
    - Create translation files for Sinhala, Tamil, English
    - Create language switcher component
    - Implement language persistence in localStorage
    - _Requirements: 12.1-12.5_

  - [x] 5.2 Translate system messages and UI text
    - Translate all static UI text
    - Translate error messages
    - Translate form labels and placeholders
    - Translate navigation items
    - _Requirements: 12.2, 12.5_

  - [ ]\* 5.3 Write property tests for language switching
    - **Property 29: Language selection updates UI**
    - **Property 30: Language preference persistence**
    - **Validates: Requirements 12.2, 12.3**

- [x] 6. Public Dashboard and Navigation
  - [x] 6.1 Create national dashboard page
    - Implement mobile-first dashboard layout
    - Create interactive map component with district markers
    - Display aggregate statistics in bottom sheet
    - Implement touch-optimized map controls
    - Add pull-to-refresh functionality
    - _Requirements: 1.1, 2.1, 15.1, 15.2_

  - [x] 6.2 Create district view page
    - Implement vertical scrolling card list of DS divisions
    - Create sticky header with district name
    - Add pull-to-refresh
    - Implement navigation to DS division views
    - Display district-level statistics
    - _Requirements: 1.2, 2.2, 2.3_

  - [x] 6.3 Create DS division view page
    - Implement card list of GS divisions
    - Create sticky header with DS division name
    - Add pull-to-refresh
    - Implement navigation to GS division views
    - Display DS division-level statistics
    - _Requirements: 1.3, 2.4, 2.5_

  - [x] 6.4 Create GS division view page
    - Implement tabbed interface (Needs, Donations, Requests, Collection Points, Dispatches)
    - Create swipeable tabs
    - Display data in card format
    - Add pull-to-refresh on each tab
    - Create floating action button for quick donation/request
    - _Requirements: 1.4, 15.3, 15.4, 15.5_

  - [ ]\* 6.5 Write property tests for navigation
    - **Property 1: Geographic hierarchy completeness**
    - **Property 2: GS division data completeness**
    - **Property 4: Dashboard aggregation accuracy**
    - **Validates: Requirements 1.2, 1.3, 1.4, 15.1**

- [x] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Real-Time Subscriptions
  - [x] 8.1 Implement Realtime subscription hooks
    - Create useRealtimeSubscription hook
    - Create useNeedsSubscription hook
    - Create useDonationsSubscription hook
    - Create useRequestsSubscription hook
    - Handle connection errors and reconnection
    - _Requirements: 11.1-11.5_

  - [x] 8.2 Integrate real-time updates in views
    - Add real-time updates to dashboard
    - Add real-time updates to GS division view
    - Add real-time updates to collection point views
    - Add real-time updates to request tracker
    - Implement optimistic UI updates
    - _Requirements: 3.5, 4.4, 6.4, 7.3, 8.5, 9.4, 10.4, 11.2, 11.3, 11.4, 11.5_

  - [ ]\* 8.3 Write property tests for real-time updates
    - **Property 27: Real-time propagation on data changes**
    - **Property 28: Real-time subscription without page refresh**
    - **Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5**

- [x] 9. Donation Flow
  - [x] 9.1 Create donation form component
    - Implement bottom sheet modal on mobile
    - Create step-by-step wizard (Location → Details → Items)
    - Add progress indicator
    - Implement large touch-friendly inputs
    - Add native mobile select pickers
    - Create sticky bottom action bar
    - Implement auto-save to localStorage
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 9.2 Implement donation submission
    - Create donation submission API route
    - Implement client-side validation with Zod
    - Handle submission errors
    - Show success confirmation
    - Clear form after submission
    - _Requirements: 3.2, 3.4, 3.5_

  - [x] 9.3 Create delivery proof upload
    - Implement camera integration for mobile
    - Create file upload component
    - Implement image preview
    - Handle upload to Supabase Storage
    - Update donation status on successful upload
    - _Requirements: 4.1, 4.2, 4.3, 16.5_

  - [ ]\* 9.4 Write property tests for donation flow
    - **Property 5: Donation creation with pledged status**
    - **Property 6: Delivery proof association**
    - **Property 7: Delivery proof triggers delivered status**
    - **Property 32: Delivered status requires proof**
    - **Validates: Requirements 3.2, 3.4, 4.1, 4.2, 4.3, 17.3**

- [x] 10. Request Flow
  - [x] 10.1 Create request form component
    - Implement bottom sheet modal on mobile
    - Create step-by-step wizard (Location → Contact → Situation → Items)
    - Add progress indicator
    - Implement large text areas with character count
    - Use native mobile inputs
    - Create sticky bottom action bar
    - _Requirements: 5.1, 5.2_

  - [x] 10.2 Implement request submission
    - Create request submission API route
    - Generate unique tracking code
    - Implement client-side validation
    - Handle submission errors
    - Show success screen with tracking code
    - Implement copy-to-clipboard functionality
    - Add native share API integration
    - _Requirements: 5.2, 5.3, 5.4_

  - [x] 10.3 Create request tracker component
    - Implement full-screen search interface
    - Create large input field for tracking code
    - Display status timeline with visual indicators
    - Add pull-to-refresh for status updates
    - Implement share status button
    - Store recent tracking codes in localStorage
    - _Requirements: 5.5_

  - [ ]\* 10.4 Write property tests for request flow
    - **Property 10: Request tracking code uniqueness**
    - **Property 11: Request tracking code retrieval**
    - **Property 12: Request status transitions**
    - **Property 13: Request closure requires reason**
    - **Validates: Requirements 5.3, 5.5, 10.2, 10.5**

- [x] 11. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Coordinator Authentication
  - [x] 12.1 Create login page
    - Implement mobile-first login form
    - Add email and password inputs
    - Implement form validation
    - Handle authentication errors
    - Redirect to coordinator dashboard on success
    - _Requirements: 13.2_

  - [x] 12.2 Implement authentication flow
    - Create authentication context
    - Implement login function
    - Implement logout function
    - Handle token refresh
    - Implement protected route wrapper
    - _Requirements: 13.2, 13.3_

  - [x] 12.3 Create coordinator layout
    - Implement coordinator-specific navigation
    - Add user profile menu
    - Create logout functionality
    - Display assigned areas
    - _Requirements: 13.3_

  - [ ]\* 12.4 Write property tests for authentication
    - **Property 15: Need creation requires authentication**
    - **Property 25: Coordinator authentication requirement**
    - **Property 26: Account deactivation revokes access**
    - **Validates: Requirements 6.1, 13.2, 13.3, 13.4, 13.5**

- [x] 13. Coordinator Need Management
  - [x] 13.1 Create need management page
    - Implement list view with swipe actions
    - Add floating action button to create need
    - Create filter chips (scrollable horizontally)
    - Implement pull-to-refresh
    - Add bulk actions via long-press selection
    - _Requirements: 6.1, 6.2, 6.3, 6.5_

  - [x] 13.2 Create need form component
    - Implement bottom sheet for create/edit
    - Add GS/DS division selector
    - Add item type and quantity inputs
    - Add priority selector
    - Implement validation
    - _Requirements: 6.2_

  - [x] 13.3 Implement need CRUD operations
    - Create need creation function
    - Create need update function
    - Create need deletion function
    - Implement area-based authorization checks
    - Handle errors and show feedback
    - _Requirements: 6.2, 6.3, 6.5_

  - [ ]\* 13.4 Write property tests for need management
    - **Property 15: Need creation requires authentication**
    - **Property 16: Need updates modify records**
    - **Property 17: Need deletion removes from public view**
    - **Validates: Requirements 6.1, 6.3, 6.5**

- [x] 14. Coordinator Donation Verification
  - [x] 14.1 Create donation verification page
    - Implement card-based list of pending donations
    - Add swipe right to approve, left to reject
    - Create tap card for full details in bottom sheet
    - Implement image viewer for delivery proof (pinch-to-zoom)
    - Add quick action buttons at bottom of detail view
    - Create filter tabs (Pending, Approved, Rejected)
    - _Requirements: 9.1, 9.2, 9.3, 9.5_

  - [x] 14.2 Implement donation verification actions
    - Create approve donation function
    - Create reject donation function (with reason)
    - Implement area-based authorization
    - Handle errors and show feedback
    - Update UI optimistically
    - _Requirements: 9.2, 9.3_

  - [ ]\* 14.3 Write property tests for donation verification
    - **Property 8: Donation verification status transitions**
    - **Property 9: Donation filtering by status**
    - **Validates: Requirements 9.1, 9.2, 9.3**

- [x] 15. Coordinator Collection Point Management
  - [x] 15.1 Create collection point management page
    - Implement map view with collection point markers
    - Create tap marker for bottom sheet with details
    - Display stock levels as progress bars
    - Add swipe up for full stock management
    - Create floating action button to add collection point
    - _Requirements: 7.1, 7.2, 7.4, 7.5_

  - [x] 15.2 Create collection point form
    - Implement bottom sheet for create/edit
    - Add name, address, contact, operating hours inputs
    - Add geolocation integration for coordinates
    - Implement validation
    - _Requirements: 7.1_

  - [x] 15.3 Implement stock management
    - Create stock update interface with +/- buttons
    - Implement stock quantity validation (non-negative)
    - Handle concurrent stock updates
    - Show real-time stock updates
    - _Requirements: 7.2, 17.2_

  - [x] 15.4 Implement collection point activation/deactivation
    - Create toggle for active status
    - Update public visibility
    - Handle errors and show feedback
    - _Requirements: 7.5_

  - [ ]\* 15.5 Write property tests for collection points
    - **Property 21: Stock non-negativity**
    - **Property 23: Collection point deactivation**
    - **Validates: Requirements 7.2, 7.5, 17.2**

- [x] 16. Coordinator Dispatch Management
  - [x] 16.1 Create dispatch management page
    - Implement timeline view of dispatches
    - Add status badges (In-Transit, Delivered)
    - Create swipe actions for status updates
    - Implement map view showing dispatch routes
    - Add filter by status with chips
    - _Requirements: 8.1, 8.3, 8.4, 15.5_

  - [x] 16.2 Create dispatch form
    - Implement bottom sheet for creating dispatch
    - Add collection point selector
    - Add GS division selector
    - Add item type and quantity inputs
    - Validate sufficient stock before dispatch
    - _Requirements: 8.1, 17.1_

  - [x] 16.3 Implement dispatch operations
    - Create dispatch creation function
    - Reduce collection point stock on dispatch
    - Set initial status to "in-transit"
    - Create mark as delivered function
    - Handle errors and show feedback
    - _Requirements: 8.2, 8.3, 8.4_

  - [ ]\* 16.4 Write property tests for dispatches
    - **Property 18: Stock reduction on dispatch**
    - **Property 19: Dispatch initial status**
    - **Property 20: Dispatch status transition to delivered**
    - **Property 22: Sufficient stock for dispatch**
    - **Validates: Requirements 8.2, 8.3, 8.4, 17.1**

- [x] 17. Coordinator Request Management
  - [x] 17.1 Create request management page
    - Implement card list with status color coding
    - Add swipe actions for status updates
    - Create tap for full details in bottom sheet
    - Filter by status and assigned area
    - Add pull-to-refresh
    - _Requirements: 10.1, 10.2, 10.4, 10.5_

  - [x] 17.2 Implement request status updates
    - Create status update function
    - Validate status values
    - Implement area-based authorization
    - Handle errors and show feedback
    - _Requirements: 10.2_

  - [x] 17.3 Implement request notes
    - Create add note interface
    - Add voice input support
    - Store notes with timestamp and coordinator ID
    - Display notes in timeline format
    - _Requirements: 10.3_

  - [x] 17.4 Implement request closure
    - Create close request function
    - Require closure reason
    - Validate closure reason is non-empty
    - Handle errors and show feedback
    - _Requirements: 10.5_

  - [ ]\* 17.5 Write property tests for request management
    - **Property 12: Request status transitions**
    - **Property 13: Request closure requires reason**
    - **Property 14: Request notes include metadata**
    - **Property 24: Coordinator area-based access**
    - **Validates: Requirements 10.1, 10.2, 10.3, 10.5**

- [x] 18. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 19. Super Admin Functionality
  - [x] 19.1 Create coordinator management page
    - Implement list of coordinators with avatar and status
    - Add swipe to deactivate
    - Create tap for full profile in bottom sheet
    - Add floating action button to add coordinator
    - _Requirements: 13.1, 13.4_

  - [x] 19.2 Create coordinator form
    - Implement bottom sheet for create/edit
    - Add email, name, role inputs
    - Create area assignment with searchable multi-select
    - Implement validation
    - _Requirements: 13.1_

  - [x] 19.3 Implement coordinator CRUD operations
    - Create coordinator creation function
    - Create coordinator update function
    - Create coordinator deactivation function
    - Handle errors and show feedback
    - _Requirements: 13.1, 13.4_

  - [x] 19.4 Create audit log viewer
    - Implement timeline view of actions
    - Add infinite scroll loading
    - Create filter bottom sheet with date picker
    - Implement expandable cards for details
    - Add export button in header
    - Create search bar at top
    - _Requirements: 18.1, 18.2, 18.3, 18.4_

  - [ ]\* 19.5 Write property tests for admin functionality
    - **Property 26: Account deactivation revokes access**
    - **Property 34: Write operations create audit logs**
    - **Property 35: Audit logs capture value changes**
    - **Property 36: Audit log queryability**
    - **Validates: Requirements 13.4, 18.1, 18.2, 18.3**

- [x] 20. Data Export Functionality
  - [x] 20.1 Create export API route
    - Implement GET /api/export endpoint
    - Support CSV and JSON formats
    - Implement filtering by date range and type
    - Include all public data (needs, donations, requests, collection points, dispatches)
    - Include timestamps for all records
    - Optimize for datasets under 10,000 records
    - _Requirements: 1.5, 14.1, 14.2, 14.3, 14.4, 14.5_

  - [x] 20.2 Create export UI component
    - Add export button to dashboard
    - Create format selector (CSV/JSON)
    - Add date range picker
    - Show download progress
    - Handle errors and show feedback
    - _Requirements: 14.1_

  - [ ]\* 20.3 Write property tests for data export
    - **Property 3: Data export completeness**
    - **Property 41: Export generation performance**
    - **Validates: Requirements 1.5, 14.2, 14.3, 14.4, 14.5**

- [x] 21. Progressive Web App (PWA) Features
  - [x] 21.1 Configure PWA manifest
    - Create manifest.json with app metadata
    - Add app icons for different sizes
    - Configure display mode and theme colors
    - Set up start URL and scope
    - _Requirements: 16.1_

  - [x] 21.2 Implement service worker
    - Set up service worker with next-pwa
    - Implement cache-first strategy for static assets
    - Implement network-first strategy for API calls
    - Create offline fallback page
    - _Requirements: 19.1_

  - [x] 21.3 Implement offline functionality
    - Cache dashboard data for offline viewing
    - Queue donation/request submissions when offline
    - Implement background sync for queued submissions
    - Show offline indicator
    - Handle sync conflicts
    - _Requirements: 20.1, 20.5_

  - [ ]\* 21.4 Write integration tests for PWA features
    - Test offline viewing
    - Test background sync
    - Test service worker caching
    - _Requirements: 19.1, 20.1, 20.5_

- [x] 22. Performance Optimization
  - [x] 22.1 Implement code splitting and lazy loading
    - Configure route-based code splitting
    - Implement component lazy loading
    - Add dynamic imports for heavy features
    - Prefetch critical routes
    - _Requirements: 19.1, 19.2_

  - [x] 22.2 Optimize images and assets
    - Configure next/image optimization
    - Implement responsive images with srcset
    - Use WebP format with fallbacks
    - Add blur placeholders
    - _Requirements: 19.1, 19.4_

  - [x] 22.3 Implement virtual scrolling for lists
    - Add virtual scrolling to long lists
    - Implement infinite scroll with pagination
    - Optimize re-renders with React.memo
    - _Requirements: 19.4_

  - [ ]\* 22.4 Write performance tests
    - **Property 37: Dashboard load time**
    - **Property 38: Navigation performance**
    - **Property 39: Donation submission performance**
    - **Property 40: List rendering performance**
    - **Validates: Requirements 19.1, 19.2, 19.3, 19.4**

- [x] 23. Error Handling and Validation
  - [x] 23.1 Implement comprehensive error handling
    - Create error boundary components
    - Implement network error handling
    - Create validation error display
    - Implement file upload error handling
    - Add real-time connection error handling
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5_

  - [x] 23.2 Implement data validation
    - Create Zod schemas for all forms
    - Implement client-side validation
    - Implement server-side validation
    - Add concurrent update handling
    - _Requirements: 17.4, 17.5_

  - [ ]\* 23.3 Write property tests for error handling
    - **Property 33: Validation error handling**
    - **Validates: Requirements 17.5, 20.2**

- [x] 24. Accessibility Improvements
  - [x] 24.1 Implement keyboard navigation
    - Add keyboard shortcuts for common actions
    - Ensure all interactive elements are keyboard accessible
    - Implement focus management
    - Add skip links
    - _Requirements: 16.1_

  - [x] 24.2 Implement screen reader support
    - Add ARIA labels and roles
    - Implement live regions for dynamic content
    - Add descriptive alt text for images
    - Test with VoiceOver and TalkBack
    - _Requirements: 16.1_

  - [x] 24.3 Ensure color contrast and readability
    - Verify color contrast ratios (WCAG AA)
    - Support text scaling up to 200%
    - Implement reduced motion support
    - Test in bright sunlight conditions
    - _Requirements: 16.1_

  - [ ]\* 24.4 Write accessibility tests
    - Test keyboard navigation
    - Test screen reader compatibility
    - Test color contrast
    - _Requirements: 16.1_

- [x] 25. Final Testing and Deployment
  - [x] 25.1 Conduct end-to-end testing
    - Test complete donation flow
    - Test complete request flow
    - Test coordinator workflows
    - Test admin workflows
    - Test real-time updates across multiple clients
    - Test on real mobile devices
    - _Requirements: All_

  - [x] 25.2 Conduct performance testing
    - Run Lighthouse audits
    - Test on 3G network
    - Load test with k6
    - Test with 1000 concurrent users
    - _Requirements: 19.1-19.5_

  - [x] 25.3 Conduct security testing
    - Test RLS policy enforcement
    - Test authentication bypass attempts
    - Test authorization boundaries
    - Run OWASP ZAP scan
    - _Requirements: 13.1-13.5, 17.1-17.5_

  - [x] 25.4 Set up monitoring and alerting
    - Configure Vercel Analytics
    - Set up Sentry for error tracking
    - Configure Supabase monitoring
    - Set up alert thresholds
    - _Requirements: All_

  - [x] 25.5 Deploy to production
    - Deploy to Vercel production
    - Apply database migrations
    - Verify environment variables
    - Test production deployment
    - Monitor for errors
    - _Requirements: All_

- [ ] 26. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
