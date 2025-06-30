
import type * as z from 'zod';

export type FormFieldDefinition = {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea';
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  validation?: z.ZodTypeAny;
};

// This type represents a category, which can contain sub-categories of the same type.
export interface Category {
  id: string;
  name: string;
  slug: string;
  value: string; // for compatibility
  label: string; // for compatibility
  description?: string | null;
  parentId?: string | null;
  subCategories?: Category[];
  specificFields?: FormFieldDefinition[];
}

// The large static CATEGORIES array has been removed.
// Category data is now fetched from Firestore.
