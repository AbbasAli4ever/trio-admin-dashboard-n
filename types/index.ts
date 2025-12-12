export type Section = 'cafe' | 'flowers' | 'books';

export interface Collection {
  id: string;
  title: string;
  section: Section;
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

export interface Product {
  id: string;
  title: string;
  section: Section;
  price: number;
  inventory: {
    quantity: number;
    tracked: boolean;
  };
  images: string[];
  description?: string;
  variants?: Variant[];
  collections: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Variant {
  id: string;
  title: string;
  price: number;
  inventory: number;
  sku?: string;
}

export interface Rule {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon?: any;
  children?: NavItem[];
}
