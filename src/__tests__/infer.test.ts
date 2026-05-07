import { describe, it, expect } from 'vitest';
import { inferType } from '../infer.js';

describe('inferType', () => {
  it('should return "number" for valid numeric strings', () => {
    expect(inferType('42')).toBe('number');
    expect(inferType('3.14')).toBe('number');
    expect(inferType('  -123.45  ')).toBe('number');
    expect(inferType('0')).toBe('number');
  });

  it('should return "boolean" for case-insensitive true/false', () => {
    expect(inferType('true')).toBe('boolean');
    expect(inferType('TRUE')).toBe('boolean');
    expect(inferType('False')).toBe('boolean');
    expect(inferType('false')).toBe('boolean');
  });

  it('should return "empty" for empty or whitespace-only strings', () => {
    expect(inferType('')).toBe('empty');
    expect(inferType(' ')).toBe('empty');
    expect(inferType('  \t \n ')).toBe('empty');
  });

  it('should return "string" for non-numeric, non-boolean values', () => {
    expect(inferType('hello')).toBe('string');
    expect(inferType('123abc')).toBe('string');
    expect(inferType('trueish')).toBe('string');
    expect(inferType('falsehood')).toBe('string');
    expect(inferType('null')).toBe('string');
    expect(inferType('undefined')).toBe('string');
  });

  it('should return "string" for NaN-inducing strings after parseFloat', () => {
    expect(inferType('NaN')).toBe('string');
    expect(inferType('Infinity')).toBe('string');
    expect(inferType('-Infinity')).toBe('string');
    expect(inferType('1e1000')).toBe('string'); // though this is a number, JS handles it as finite
    expect(inferType('1e309')).toBe('number'); // edge: still finite in JS
  });

  it('should handle mixed alphanumeric with numbers correctly', () => {
    expect(inferType('123abc')).toBe('string');
    expect(inferType('abc123')).toBe('string');
    expect(inferType('12.34.56')).toBe('string'); // invalid float
    expect(inferType('12.34.56')).toBe('string');
  });

  it('should correctly parse scientific notation that results in finite numbers', () => {
    expect(inferType('1e3')).toBe('number');
    expect(inferType('2.5e-2')).toBe('number');
  });
});
