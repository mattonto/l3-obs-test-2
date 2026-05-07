import { describe, it, expect } from 'vitest';
import { parseCsv } from '../lexer.js';

describe('parseCsv', () => {
  it('parses basic CSV with headers and data', () => {
    const result = parseCsv('a,b\n1,2');
    expect(result).toEqual([['a', 'b'], ['1', '2']]);
  });

  it('handles quoted field containing delimiter', () => {
    const result = parseCsv('"hello, world",b');
    expect(result).toEqual([['hello, world', 'b']]);
  });

  it('handles escaped quote inside quoted field', () => {
    const result = parseCsv('"say ""hi""",b');
    expect(result).toEqual([['say "hi"', 'b']]);
  });

  it('handles newline inside quoted field', () => {
    const result = parseCsv('"line1\nline2",b');
    expect(result).toEqual([['line1\nline2', 'b']]);
  });

  it('handles empty cells (consecutive delimiters)', () => {
    const result = parseCsv(',,');
    expect(result).toEqual([['', '', '']]);
  });

  it('handles CRLF line endings', () => {
    const result = parseCsv('a,b\r\n1,2');
    expect(result).toEqual([['a', 'b'], ['1', '2']]);
  });

  it('returns empty array for empty string', () => {
    const result = parseCsv('');
    expect(result).toEqual([]);
  });

  it('handles single field without delimiter', () => {
    const result = parseCsv('hello');
    expect(result).toEqual([['hello']]);
  });

  it('handles custom delimiter', () => {
    const result = parseCsv('a|b\n1|2', '|');
    expect(result).toEqual([['a', 'b'], ['1', '2']]);
  });

  it('handles trailing newline', () => {
    const result = parseCsv('a,b\n');
    expect(result).toEqual([['a', 'b']]);
  });

  it('handles multiple rows with mixed quoting', () => {
    const result = parseCsv('name,value\n"hello, world",42\nfoo,"say ""hi"""');
    expect(result).toEqual([
      ['name', 'value'],
      ['hello, world', '42'],
      ['foo', 'say "hi"'],
    ]);
  });

  it('handles quoted field with CRLF inside', () => {
    const result = parseCsv('"line1\r\nline2",b');
    expect(result).toEqual([['line1\r\nline2', 'b']]);
  });

  it('handles empty quoted field', () => {
    const result = parseCsv('"",b');
    expect(result).toEqual([['', 'b']]);
  });

  it('handles multiple consecutive empty cells', () => {
    const result = parseCsv('a,,,d');
    expect(result).toEqual([['a', '', '', 'd']]);
  });

  it('handles row with only empty cells', () => {
    const result = parseCsv(',,');
    expect(result).toEqual([['', '', '']]);
  });
});
