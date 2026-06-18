export type LashCurl = 'C' | 'CC' | 'D' | 'L' | 'M' | 'B' | 'LC' | 'LD';
export type LashThickness = '0.05' | '0.07' | '0.085' | '0.10' | '0.12' | '0.15' | '0.20';
export type LashEffect = 'Лисячий (Fox)' | 'Ляльковий (Doll)' | 'Білячий (Squirrel)' | 'Натуральний (Natural)' | 'Розріджений (Kim)' | 'Мокрий (Wet)';

export interface LashCard {
  curl: LashCurl;
  thickness: LashThickness;
  lengths: string; // e.g. "8-12 mm" or "8, 9, 10, 11, 12, 11, 10"
  effect: LashEffect;
  glueBrand?: string;
  notes?: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  messenger?: string; // Telegram / Instagram / WhatsApp handles
  allergies?: string;
  lashCard: LashCard;
  notes?: string;
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
  category: 'Вії' | 'Брови' | 'Додатково';
  materialsRequired?: {
    inventoryId: string;
    quantity: number;
  }[];
}

export type AppointmentStatus = 'planned' | 'completed' | 'cancelled';

export interface Appointment {
  id: string;
  clientId: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  duration: number; // in minutes
  price: number;
  status: AppointmentStatus;
  notes?: string;
  materialsDeducted?: boolean;
}

export type InventoryCategory = 'Клей' | 'Вії' | 'Препараты' | 'Препарати' | 'Витратні матеріали';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  notes?: string;
}

export interface VisitHistoryItem {
  appointmentId: string;
  date: string;
  time: string;
  serviceName: string;
  price: number;
  status: AppointmentStatus;
  notes?: string;
  lashCardSnapshot?: LashCard;
}
