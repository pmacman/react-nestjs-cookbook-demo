export interface PaginatedResult<T> {
  count: number;
  page: number;
  results: T[];
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}
