# TRIO Admin Panel - Navigation Structure

## Sidebar Navigation Map

```
┌─────────────────────────────────────┐
│  🅃 TRIO Cafe                       │
│     My Store                        │
├─────────────────────────────────────┤
│                                     │
│  🏠 Home                    [/]     │
│                                     │
│  🛒 Orders            [/orders]     │
│                                     │
│  📦 Products         [/products] ▼  │
│     └─ Collections [/collections]   │
│     └─ Inventory   [/inventory]     │
│     └─ Purchase orders              │
│     └─ Transfers                    │
│     └─ Gift cards                   │
│                                     │
│  👥 Customers       [/customers]    │
│                                     │
│  📢 Marketing       [/marketing]    │
│                                     │
│  🏷️  Discounts       [/discounts]   │
│                                     │
│  📄 Content          [/content]     │
│                                     │
│  🌍 Markets          [/markets]     │
│                                     │
│  📊 Analytics       [/analytics]    │
│                                     │
├─ SALES CHANNELS ───────────────────┤
│                                     │
│  🏪 Online Store [/online-store]    │
│                                     │
├─ APPS ──────────────────────────────┤
│                                     │
│  ➕ Add apps                        │
│                                     │
├─────────────────────────────────────┤
│  ⚙️  Settings         [/settings]   │
└─────────────────────────────────────┘
```

## Page Hierarchy

### Root Level
```
/                           Dashboard (Home)
├── /collections            Collections Management
│   ├── /cafe              Cafe Collections
│   ├── /flowers           Flowers Collections
│   └── /books             Books Collections
├── /products              Products Management
├── /orders                Orders Management
└── /customers             Customers Management
```

## Collections Section Routes

### Main Collections
- **Path**: `/collections`
- **Purpose**: View all collections across all sections
- **Features**: Search, filter, sort, add new collection

### Cafe Collections
- **Path**: `/collections/cafe`
- **Purpose**: Manage cafe-specific collections
- **Theme**: Green (☕ Coffee icon)
- **Features**: Cafe menu items, beverages, food

### Flowers Collections
- **Path**: `/collections/flowers`
- **Purpose**: Manage flower-specific collections
- **Theme**: Pink (🌸 Flower icon)
- **Features**: Bouquets, arrangements, accessories

### Books Collections
- **Path**: `/collections/books`
- **Purpose**: Manage book-specific collections
- **Theme**: Blue (📚 Book icon)
- **Features**: Book categories, authors, genres

## Header Navigation

```
┌──────────────────────────────────────────────────────────────┐
│  [🔍 Search... ⌘K]              [🔔] [MS My Store ▼]         │
└──────────────────────────────────────────────────────────────┘
```

### Header Features
- **Search Bar**: Global search (keyboard shortcut ⌘K)
- **Notifications**: Bell icon with red dot indicator
- **Store Selector**: Dropdown for switching stores

## Page Components Layout

### Typical Page Structure
```
┌─────────────────────────────────────────────────────┐
│  [Icon] Page Title                    [Add Button]  │
├─────────────────────────────────────────────────────┤
│  [Info Banner (optional)]                           │
├─────────────────────────────────────────────────────┤
│  [All ▼] [🔍 Search]  [Filter] [Sort]              │
├─────────────────────────────────────────────────────┤
│                                                     │
│  DATA TABLE                                         │
│  ┌──┬──────────────┬──────────┬────────────────┐  │
│  │☐ │ Title        │ Products │ Conditions     │  │
│  ├──┼──────────────┼──────────┼────────────────┤  │
│  │☐ │ Home page    │ 0        │ Manual         │  │
│  └──┴──────────────┴──────────┴────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## Interactive Elements

### Sidebar
- ✅ Click to navigate
- ✅ Expandable menu items
- ✅ Active state highlighting
- ✅ Hover effects

### Collections Table
- ✅ Row hover
- ✅ Checkbox selection
- ✅ Clickable titles
- ✅ Sort headers (UI ready)

### Buttons
- ✅ Primary (Green background)
- ✅ Outline (Border only)
- ✅ Ghost (No background)
- ✅ Icon-only buttons

## Navigation States

### Active Page
- Sidebar item has gray background
- Font weight increased
- Visual indicator

### Hover State
- Light gray background
- Smooth transition
- Cursor pointer

### Focus State
- Blue ring around focused element
- Keyboard accessible

## URL Structure

### Collections
```
/collections              → All collections
/collections/cafe         → Cafe only
/collections/flowers      → Flowers only
/collections/books        → Books only
/collections/[id]         → Edit specific collection (future)
/collections/new          → Create new collection (future)
```

### Products
```
/products                 → All products
/products/[id]           → Edit product (future)
/products/new            → Create product (future)
```

## Keyboard Shortcuts (Planned)

- `⌘K` or `Ctrl+K` - Open search
- `Esc` - Close modals/dialogs
- `Enter` - Submit forms
- Arrow keys - Navigate tables

## Mobile Navigation (Future)

On mobile screens:
- Sidebar becomes hamburger menu
- Full-screen overlay
- Touch gestures
- Swipe to close

## Breadcrumbs (Future)

Example navigation trail:
```
Home > Products > Collections > Cafe > Edit "Breakfast Menu"
```

## Search Scope

### Global Search (Header)
Searches across:
- Products
- Collections
- Orders
- Customers

### Page Search (Collections)
Filters current page only

## Filter Options (UI Ready)

Collections can be filtered by:
- Section (Cafe, Flowers, Books)
- Condition type (Manual, Automatic)
- Product count
- Date created

## Sort Options (UI Ready)

Collections can be sorted by:
- Title (A-Z, Z-A)
- Product count (High-Low, Low-High)
- Date created (Newest, Oldest)
- Last updated

## Quick Actions

### From Collections Table
- Click row → Edit collection
- Checkbox → Bulk actions
- Title link → Quick edit

### From Sidebar
- Click "Collections" → All collections
- Click nested items → Specific sections

## Navigation Best Practices

1. **Active State**: Always shows current page
2. **Breadcrumbs**: Shows navigation path (future)
3. **Back Button**: Browser back works correctly
4. **Deep Links**: All pages have shareable URLs
5. **Loading States**: Smooth transitions (future)

## Access Control (Future)

Different roles see different menu items:
- Admin: Full access
- Manager: Limited access
- Staff: View only

## External Links

- "Learn more about collections" → Help documentation
- "Add apps" → App marketplace

---

This navigation structure provides:
✅ Clear hierarchy
✅ Easy access to all features
✅ Intuitive organization
✅ Scalable for future features
✅ Mobile-ready foundation
