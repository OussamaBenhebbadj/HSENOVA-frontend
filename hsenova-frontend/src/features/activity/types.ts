export interface Activity {
  id: string;
  action: string;
  entityType: string | null;
  entityId: number | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  actor: { id: number; firstName: string | null; lastName: string | null } | null;
}

export interface Paginated<T> {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}
