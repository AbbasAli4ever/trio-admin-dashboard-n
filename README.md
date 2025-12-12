# TRIO Cafe Admin Panel

A beautiful, Shopify-inspired admin panel for managing a cafe business with three sections: Cafe, Flowers, and Books.

## Features

- **Modern UI**: Clean, professional interface inspired by Shopify's design
- **Three Business Sections**: Separate management for Cafe, Flowers, and Books
- **Collections Management**: Organize products into collections
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Type-Safe**: Built with TypeScript for better developer experience

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **UI Components**: Custom components based on shadcn/ui

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
├── app/                      # Next.js app directory
│   ├── layout.tsx           # Root layout with sidebar/header
│   ├── page.tsx             # Dashboard page
│   ├── collections/         # Collections pages
│   │   ├── page.tsx        # All collections
│   │   ├── cafe/           # Cafe collections
│   │   ├── flowers/        # Flowers collections
│   │   └── books/          # Books collections
│   ├── products/           # Products management
│   ├── orders/             # Orders management
│   └── customers/          # Customers management
├── components/
│   ├── ui/                 # Base UI components
│   ├── layout/             # Layout components
│   └── collections/        # Collection-specific components
├── lib/                    # Utilities and helpers
├── types/                  # TypeScript type definitions
└── public/                 # Static assets
```

## Available Pages

- **Dashboard** (`/`) - Overview of your business
- **Collections** (`/collections`) - Manage all collections
  - Cafe Collections (`/collections/cafe`)
  - Flowers Collections (`/collections/flowers`)
  - Books Collections (`/collections/books`)
- **Products** (`/products`) - Product management
- **Orders** (`/orders`) - Order tracking
- **Customers** (`/customers`) - Customer management

## Features Breakdown

### Sidebar Navigation
- Collapsible menu items
- Active state highlighting
- Organized sections (Sales channels, Apps)
- Quick access to all major features

### Collections Management
- View all collections in a table format
- Section-specific filtering
- Search and filter capabilities
- Empty states for better UX

### Design System
- Consistent color scheme (Shopify green accent)
- Clean typography
- Smooth transitions
- Hover states for better interactivity

## Next Steps

1. **Collection CRUD**: Implement create, edit, delete operations
2. **Products Module**: Full product management system
3. **Orders System**: Track and manage customer orders
4. **Database Integration**: Connect to a database (PostgreSQL/MongoDB)
5. **Authentication**: Add user login and permissions
6. **Analytics**: Dashboard with business metrics
7. **Settings**: Store configuration and preferences

## Development

### Adding New Pages

Create a new folder in the `app` directory:

```bash
mkdir -p app/new-feature
touch app/new-feature/page.tsx
```

### Creating Components

Add components to the `components` directory:

```bash
mkdir -p components/feature-name
touch components/feature-name/component-name.tsx
```

### Styling

This project uses Tailwind CSS. Customize the theme in [tailwind.config.ts](tailwind.config.ts).

## Documentation

- [plan.md](plan.md) - Development roadmap and progress
- [context.md](context.md) - Detailed technical documentation for AI models

## Contributing

This is a private project for TRIO Cafe. For any questions or issues, contact the development team.

## License

Proprietary - All rights reserved
