export type CategoryId =
  | 'image-media'
  | 'text-writing'
  | 'dev-code'
  | 'security-crypto'
  | 'color-css'
  | 'unit-converters'
  | 'math-science'
  | 'finance-business'
  | 'health-everyday'
  | 'date-time';

export type WorkspaceEngine =
  | 'text'
  | 'dev-crypto'
  | 'image'
  | 'design-css'
  | 'unit'
  | 'calculator';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  accent: string;
  bgTint: string;
}

export interface ToolParamOption {
  label: string;
  value: string;
}

export interface ToolParamDef {
  key: string;
  label: string;
  type: 'number' | 'text' | 'select' | 'boolean' | 'color' | 'range';
  defaultValue: string | number | boolean;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  options?: ToolParamOption[];
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  subcategory: string;
  engine: WorkspaceEngine;
  tags: string[];
  popular?: boolean;
  /** Engine-specific config payload */
  config: Record<string, unknown>;
}
