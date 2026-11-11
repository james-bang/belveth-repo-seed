export interface FrontmatterSchemaMapping {
  appliesTo?: string | string[];
  file: string;
  enabled?: boolean;
}

export interface ResolvedFrontmatterSchemaEntry extends FrontmatterSchemaMapping {
  key?: string;
  schema?: Record<string, unknown>;
}
