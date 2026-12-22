import { FormField } from 'src/app/models/formFields/form-field.model';
import { nameContainsPattern } from 'src/app/models/pagination.model';

/** The search by name of a list, for the `filters` of `app-filtered-paginated-table`. */
export function nameSearchFilters(dataCyPrefix: string): FormField[] {
  return [{
    type: 'string', name: 'q', label: 'COMMON._search_by_name', placeholder: 'COMMON._search_by_name',
    colSpan: 3, dataCy: `${dataCyPrefix}Search`,
  }];
}

/** What the search adds to the query of the list: nothing while it is empty. */
export function nameQuery(filters: Record<string, unknown> = {}): Record<string, string> {
  const text = typeof filters['q'] === 'string' ? filters['q'].trim() : '';
  return text ? { 'name*': nameContainsPattern(text) } : {};
}
