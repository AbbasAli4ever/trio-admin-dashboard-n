# TRIO Admin Panel - Quick Start Guide

## Get Running in 2 Minutes

### Step 1: Install Dependencies
```bash
npm install
```
*This will take 30-60 seconds*

### Step 2: Start Development Server
```bash
npm run dev
```
*Server starts in 3-5 seconds*

### Step 3: Open Browser
Navigate to: **http://localhost:3000**

That's it! 🎉

---

## What You'll See

### Homepage (Dashboard)
When you first open the app, you'll see:
- Dashboard with 3 stat cards (Products, Orders, Customers)
- Left sidebar with full navigation
- Top header with search bar

### Navigation
Click on items in the sidebar:
- **Home** → Dashboard
- **Collections** → View all collections
- **Products** → Products page (empty state)
- **Orders** → Orders page (empty state)
- **Customers** → Customers page (empty state)

### Collections Pages
1. Click **Products** in sidebar to expand
2. Click **Collections** to see all collections
3. Try section-specific pages:
   - `/collections/cafe` - Cafe collections (green theme)
   - `/collections/flowers` - Flowers collections (pink theme)
   - `/collections/books` - Books collections (blue theme)

---

## Available Routes

Type these in your browser:

### Main Pages
- `http://localhost:3000/` - Dashboard
- `http://localhost:3000/collections` - All collections
- `http://localhost:3000/products` - Products
- `http://localhost:3000/orders` - Orders
- `http://localhost:3000/customers` - Customers

### Section Pages
- `http://localhost:3000/collections/cafe` - Cafe collections
- `http://localhost:3000/collections/flowers` - Flowers collections
- `http://localhost:3000/collections/books` - Books collections

---

## Testing the UI

### Try These Interactions

#### Sidebar
- ✅ Click "Products" to expand/collapse menu
- ✅ Click any menu item to navigate
- ✅ Notice active page highlighting
- ✅ Hover over items to see hover effect

#### Collections Page
- ✅ See the data table with "Home page" collection
- ✅ Hover over table rows
- ✅ Click the search input
- ✅ Click the filter/sort buttons (UI only)
- ✅ Click "Add collection" button (UI only)

#### Header
- ✅ Click search bar
- ✅ See keyboard shortcut (⌘K)
- ✅ Notice notification bell with red dot
- ✅ See store selector dropdown

---

## Project Structure Overview

```
trio-admin/
├── app/                      # Pages
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Dashboard
│   ├── collections/         # Collections pages
│   │   ├── page.tsx
│   │   ├── cafe/
│   │   ├── flowers/
│   │   └── books/
│   ├── products/
│   ├── orders/
│   └── customers/
├── components/
│   ├── ui/                  # Base components
│   ├── layout/              # Layout components
│   └── collections/         # Feature components
├── lib/                     # Utilities
├── types/                   # TypeScript types
└── public/                  # Static files
```

---

## Making Changes

### Edit a Page
1. Open any file in `app/`
2. Make changes
3. Save file
4. Browser auto-refreshes! 🔥

**Example**: Edit `app/page.tsx` to change the dashboard.

### Create New Page
```bash
mkdir -p app/new-page
touch app/new-page/page.tsx
```

### Add UI Component
```bash
touch components/ui/new-component.tsx
```

---

## Common Tasks

### Change Colors
Edit `tailwind.config.ts`:
```typescript
colors: {
  shopify: {
    green: "#YOUR_COLOR", // Change this
  }
}
```

### Add Navigation Item
Edit `components/layout/sidebar.tsx`:
```typescript
const navigationItems: NavItem[] = [
  // Add new item here
  { title: "New Page", href: "/new-page", icon: YourIcon },
];
```

### Modify Table Columns
Edit `components/collections/collections-table.tsx`

---

## Building for Production

### Build
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Deploy to Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

---

## Troubleshooting

### Port 3000 Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

### Module Not Found Error
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors
```bash
# Check for errors
npm run build

# Fix auto-fixable issues
npx eslint . --fix
```

---

## Development Tips

### Hot Reload
- Save any file → Browser auto-refreshes
- No need to restart server
- Changes appear instantly

### TypeScript IntelliSense
- Use VS Code for best experience
- Auto-completion works everywhere
- Type errors shown in real-time

### Tailwind CSS
- Classes are auto-completed
- See styles update immediately
- Purges unused CSS in production

---

## File You'll Edit Most

For typical tasks, you'll work with:

### Adding Features
1. `app/[feature]/page.tsx` - New pages
2. `components/[feature]/` - Feature components
3. `types/index.ts` - Type definitions

### Styling
1. `tailwind.config.ts` - Theme configuration
2. `app/globals.css` - Global styles
3. Component files - Component-specific styles

### Data
1. `lib/data.ts` - Mock data (for now)
2. Future: API routes in `app/api/`

---

## Documentation Files

Quick reference for different needs:

- **README.md** - General project info
- **plan.md** - Development roadmap
- **context.md** - Technical deep-dive (for AI)
- **FEATURES.md** - What's implemented
- **NAVIGATION.md** - Navigation structure
- **PROJECT_SUMMARY.md** - Overall summary
- **QUICK_START.md** - This file!

---

## Next Steps

Once you're comfortable:

1. **Add More Data**: Edit `lib/data.ts` to add collections
2. **Create Forms**: Build create/edit collection forms
3. **Connect Database**: Set up Prisma or similar
4. **Add Authentication**: Implement login system
5. **Build API Routes**: Create backend endpoints

---

## Getting Help

### Check Documentation
1. Start with README.md
2. See plan.md for roadmap
3. Check FEATURES.md for what's built
4. Read context.md for technical details

### Common Issues
- Build errors → Check TypeScript errors
- Style issues → Check Tailwind classes
- Routing issues → Check file structure in `app/`

---

## Performance

Current metrics:
- **Dev server start**: 3-5 seconds
- **Page load**: Instant (after first load)
- **Hot reload**: < 1 second
- **Build time**: ~30 seconds

---

## Browser DevTools

### Useful for Development
- **Elements tab**: Inspect HTML/CSS
- **Console tab**: See errors/logs
- **Network tab**: Check API calls (future)
- **React DevTools**: Install for component debugging

---

## VS Code Extensions

Recommended:
- **ES7+ React/Redux/React-Native snippets**
- **Tailwind CSS IntelliSense**
- **TypeScript Vue Plugin (Volar)**
- **Prettier**
- **ESLint**

---

## Success Checklist

After setup, you should:
- ✅ See dashboard at http://localhost:3000
- ✅ Navigate between pages via sidebar
- ✅ See Shopify-inspired design
- ✅ Notice active page highlighting
- ✅ View collections table
- ✅ See section-specific pages
- ✅ Experience smooth hover effects
- ✅ Notice responsive layout

If all checked, you're ready to develop! 🚀

---

## Questions?

Refer to:
- Technical details → context.md
- Feature list → FEATURES.md
- Navigation → NAVIGATION.md
- Development plan → plan.md

**Happy coding!** 💻
