import { nameQuery, nameSearchFilters } from './name-search';

describe('name search', () => {
  it('adds nothing to the query while the search is empty', () => {
    expect(nameQuery()).toEqual({});
    expect(nameQuery({ q: null })).toEqual({});
    expect(nameQuery({ q: '   ' })).toEqual({});
  });

  it('asks for the names that contain the text, ignoring case and taking it literally', () => {
    expect(nameQuery({ q: ' cloud (v2) ' })).toEqual({ 'name*': '(?i)cloud \\(v2\\)' });
  });

  it('matches any character where the query cannot carry the one typed', () => {
    expect(nameQuery({ q: 'c++ #1 a&b' })).toEqual({ 'name*': '(?i)c.. .1 a.b' });
  });

  it('is a single text field', () => {
    expect(nameSearchFilters('offer')).toEqual([expect.objectContaining({ type: 'string', name: 'q', dataCy: 'offerSearch' })]);
  });
});
