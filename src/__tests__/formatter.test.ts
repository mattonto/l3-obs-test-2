import { describe, it, expect } from 'vitest';
import { formatSummary, formatColumnLine, type ColumnSummary } from '../formatter';

describe('formatColumnLine', () => {
  it('formats a single column line correctly', () => {
    const column: ColumnSummary = {
      name: 'age',
      totalRows: 5,
      numberCount: 3,
      stringCount: 1,
      booleanCount: 0,
      emptyCount: 1,
    };
    const result = formatColumnLine(column);
    expect(result).toBe(
      'age: total rows: 5, type counts: {number: 3, string: 1, boolean: 0, empty: 1}',
    );
  });

  it('handles all counts as zero', () => {
    const column: ColumnSummary = {
      name: 'empty_col',
      totalRows: 0,
      numberCount: 0,
      stringCount: 0,
      booleanCount: 0,
      emptyCount: 0,
    };
    const result = formatColumnLine(column);
    expect(result).toBe(
      'empty_col: total rows: 0, type counts: {number: 0, string: 0, boolean: 0, empty: 0}',
    );
  });

  it('handles column name with special characters', () => {
    const column: ColumnSummary = {
      name: 'user email',
      totalRows: 2,
      numberCount: 0,
      stringCount: 2,
      booleanCount: 0,
      emptyCount: 0,
    };
    const result = formatColumnLine(column);
    expect(result).toBe(
      'user email: total rows: 2, type counts: {number: 0, string: 2, boolean: 0, empty: 0}',
    );
  });
});

describe('formatSummary', () => {
  it('R3: Single column produces expected format', () => {
    const columns: ColumnSummary[] = [
      {
        name: 'name',
        totalRows: 3,
        numberCount: 0,
        stringCount: 3,
        booleanCount: 0,
        emptyCount: 0,
      },
    ];
    const result = formatSummary(columns);
    expect(result).toBe(
      'name: total rows: 3, type counts: {number: 0, string: 3, boolean: 0, empty: 0}\n',
    );
  });

  it('R3: Multiple columns each on separate line', () => {
    const columns: ColumnSummary[] = [
      {
        name: 'id',
        totalRows: 4,
        numberCount: 4,
        stringCount: 0,
        booleanCount: 0,
        emptyCount: 0,
      },
      {
        name: 'active',
        totalRows: 4,
        numberCount: 0,
        stringCount: 0,
        booleanCount: 4,
        emptyCount: 0,
      },
      {
        name: 'notes',
        totalRows: 4,
        numberCount: 0,
        stringCount: 2,
        booleanCount: 0,
        emptyCount: 2,
      },
    ];
    const result = formatSummary(columns);
    const expected =
      'id: total rows: 4, type counts: {number: 4, string: 0, boolean: 0, empty: 0}\n' +
      'active: total rows: 4, type counts: {number: 0, string: 0, boolean: 4, empty: 0}\n' +
      'notes: total rows: 4, type counts: {number: 0, string: 2, boolean: 0, empty: 2}\n';
    expect(result).toBe(expected);
  });

  it('R3: Zero-count types shown as 0', () => {
    const columns: ColumnSummary[] = [
      {
        name: 'score',
        totalRows: 2,
        numberCount: 2,
        stringCount: 0,
        booleanCount: 0,
        emptyCount: 0,
      },
    ];
    const result = formatSummary(columns);
    expect(result).toContain('number: 2');
    expect(result).toContain('string: 0');
    expect(result).toContain('boolean: 0');
    expect(result).toContain('empty: 0');
  });

  it('R3: Trailing newline present', () => {
    const columns: ColumnSummary[] = [
      {
        name: 'a',
        totalRows: 1,
        numberCount: 1,
        stringCount: 0,
        booleanCount: 0,
        emptyCount: 0,
      },
    ];
    const result = formatSummary(columns);
    expect(result.endsWith('\n')).toBe(true);
  });

  it('returns only a trailing newline for empty columns array', () => {
    const result = formatSummary([]);
    expect(result).toBe('\n');
  });

  it('handles many columns without error', () => {
    const columns: ColumnSummary[] = Array.from({ length: 100 }, (_, i) => ({
      name: `col_${i}`,
      totalRows: 1,
      numberCount: 1,
      stringCount: 0,
      booleanCount: 0,
      emptyCount: 0,
    }));
    const result = formatSummary(columns);
    const lines = result.split('\n').filter((l) => l.length > 0);
    expect(lines).toHaveLength(100);
    expect(result.endsWith('\n')).toBe(true);
  });
});
