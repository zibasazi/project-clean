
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

export interface City {
  id: string;
  name: string;
  provinceId: string;
  neighborhoods?: { name: string }[];
}

export interface Province {
  id: string;
  name: string;
  cities: City[];
}

export type ThemeSettings = {
    primary?: string;
    background?: string;
    accent?: string;
};

export interface Call {
  id: string;
  callerId: string;
  calleeId: string;
  conversationId: string;
  status: 'ringing' | 'connected' | 'ended' | 'declined' | 'missed' | 'calling';
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
}
