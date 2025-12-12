# TRIO Cafe Admin Panel - Technical Context Documentation

## Project Architecture

### Application Type
This is a full-stack admin panel built with Next.js 15 using the App Router architecture. The application follows a component-based architecture with server and client components separated appropriately.

### Current Implementation Status
**Phase 3 Complete** - The core layout and collections management UI is fully implemented and functional. The application is running successfully on Next.js 15 with a beautiful Shopify-inspired design.

### Directory Structure
```
/app
  /layout.tsx          - Root layout with sidebar and header
  /page.tsx            - Dashboard/Home page
  /collections         - Collections management
  /products            - Products management
  /orders              - Orders management
  /customers           - Customers management

/components
  /ui                  - shadcn/ui base components
  /layout              - Layout components (Sidebar, Header)
  /collections         - Collection-specific components
  /products            - Product-specific components

/lib
  /utils.ts            - Utility functions
  /constants.ts        - App constants and configs

/types
  /index.ts            - TypeScript type definitions
```

### Component Architecture

#### Layout Components
1. **Sidebar Component**: Left navigation panel with sections:
   - Home
   - Orders
   - Products (parent)
     - Collections (child)
     - Inventory (child)
     - Purchase orders (child)
     - Transfers (child)
     - Gift cards (child)
   - Customers
   - Marketing
   - Discounts
   - Content
   - Markets
   - Analytics
   - Sales channels (section)
   - Online Store
   - Apps (section)
   - Settings (bottom)

2. **Header Component**: Top navigation with:
   - Search bar (global search)
   - Notification bell
   - Store selector dropdown
   - Profile menu

3. **Main Content Area**: Flexible content container that adapts to different pages

#### Collections Page Components
1. **CollectionsHeader**:
   - Page title with icon
   - "Add collection" button (primary action)

2. **CollectionsToolbar**:
   - Tab navigation ("All" tab)
   - Search input
   - Filter button
   - Sort button

3. **CollectionsTable**:
   - Checkbox column for bulk selection
   - Title column with icon and text
   - Products count column
   - Product conditions column
   - Sortable headers
   - Row hover effects
   - Click-to-edit functionality

### Business Logic

#### Section Management
The application manages three distinct business sections:
1. **Cafe**: Food and beverage items, menus, pricing
2. **Flowers**: Floral arrangements, bouquets, accessories
3. **Books**: Book inventory, authors, categories

Each section has its own:
- Collections (grouping of products)
- Products (individual items)
- Inventory tracking
- Pricing structures

#### Data Flow
1. User navigates to Collections page
2. Collections data fetched (initially mock, will connect to API/database)
3. Table renders with sorting, filtering capabilities
4. User can:
   - Create new collections
   - Edit existing collections
   - Delete collections
   - Assign products to collections
   - Set collection visibility rules

### Styling System

#### Design Principles (Shopify-inspired)
- Clean, minimal interface
- Consistent spacing (using Tailwind spacing scale)
- Neutral color palette with green accents
- Clear visual hierarchy
- Subtle shadows and borders
- Smooth transitions and interactions

#### Color Scheme
- Background: White (#FFFFFF)
- Sidebar: Light gray (#F7F7F7)
- Text primary: Dark gray (#1A1A1A)
- Text secondary: Medium gray (#6D6D6D)
- Accent: Green (#008060) - Shopify green
- Hover states: Light hover backgrounds
- Borders: Light gray (#E1E1E1)

#### Typography
- Font family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto
- Headings: 600 weight
- Body: 400 weight
- Sizes: text-sm, text-base, text-lg, text-xl, text-2xl

#### Spacing
- Container padding: 24px
- Section gaps: 16px
- Card padding: 16px
- Button padding: 8px 16px

### Component Library Integration

#### shadcn/ui Components Used
- Button: Primary actions, secondary actions
- Input: Search fields, form inputs
- Table: Data tables with sorting
- Dropdown Menu: Filters, user menu
- Checkbox: Bulk selection
- Badge: Status indicators
- Card: Content containers
- Tabs: Navigation between views
- Dialog: Modals for forms
- Select: Dropdown selections
- Label: Form labels

### State Management Strategy
- Server Components for data fetching (default)
- Client Components for interactive features (marked with 'use client')
- React hooks for local state (useState, useEffect)
- Future: Consider Zustand or Context API for global state

### Routing Structure
```
/                          -> Dashboard
/collections               -> Collections list
/collections/new           -> Create collection
/collections/[id]          -> Edit collection
/collections/cafe          -> Cafe collections
/collections/flowers       -> Flowers collections
/collections/books         -> Books collections
/products                  -> Products list
/products/new              -> Create product
/products/[id]             -> Edit product
/orders                    -> Orders list
/orders/[id]               -> Order detail
/customers                 -> Customers list
/customers/[id]            -> Customer detail
/settings                  -> Settings page
```

### Data Models

#### Collection Model
```typescript
interface Collection {
  id: string;
  title: string;
  section: 'cafe' | 'flowers' | 'books';
  products: Product[];
  productCount: number;
  conditions?: {
    type: 'manual' | 'automatic';
    rules?: Rule[];
  };
  image?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Product Model
```typescript
interface Product {
  id: string;
  title: string;
  section: 'cafe' | 'flowers' | 'books';
  price: number;
  inventory: {
    quantity: number;
    tracked: boolean;
  };
  images: string[];
  description?: string;
  variants?: Variant[];
  collections: string[]; // Collection IDs
  createdAt: Date;
  updatedAt: Date;
}
```

### Performance Considerations
- Server-side rendering for initial page loads
- Static generation where possible
- Lazy loading for images
- Debounced search inputs
- Pagination for large datasets
- Optimistic UI updates

### Accessibility
- Semantic HTML structure
- ARIA labels where needed
- Keyboard navigation support
- Focus management
- Screen reader friendly
- Color contrast ratios meet WCAG AA

### Future Enhancements
- Real-time updates (WebSockets)
- Advanced filtering system
- Bulk operations
- Export functionality
- Multi-language support
- Role-based permissions
- Activity logs
- Analytics integration

## Development Notes

### Build Commands
```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Environment Variables
```
NEXT_PUBLIC_API_URL=    # API endpoint
DATABASE_URL=           # Database connection
```

### Testing Strategy
- Unit tests for utility functions
- Component tests with React Testing Library
- E2E tests with Playwright
- Manual testing for UI/UX

This documentation provides complete context for any AI model or developer to understand the codebase structure, design decisions, and implementation details.
