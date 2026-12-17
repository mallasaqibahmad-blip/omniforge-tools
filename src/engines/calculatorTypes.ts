import type { CategoryId } from '../types/tool';

export interface CalcInputField {
  key: string;
  label: string;
  type: 'number' | 'text' | 'date' | 'select';
  defaultValue: string | number;
  min?: number;
  max?: number;
  step?: number | string;
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
}

export interface CalcOutput {
  metrics: Array<{ label: string; value: string; highlight?: boolean }>;
  formula?: string;
  notes?: string;
  table?: { headers: string[]; rows: string[][] };
}

export interface CalcToolSpec {
  id: string;
  name: string;
  description: string;
  category: Extract<CategoryId, 'math-science' | 'finance-business' | 'health-everyday' | 'date-time'>;
  subcategory: string;
  tags: string[];
  popular?: boolean;
  liveMode?: 'countdown' | 'stopwatch' | 'pomodoro';
  inputs: CalcInputField[];
  compute: (v: Record<string, string | number>) => CalcOutput;
}
