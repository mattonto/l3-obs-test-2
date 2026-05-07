/**
 * Infers the type of a string value.
 *
 * Rules:
 * 1. Trim whitespace.
 * 2. If empty after trimming → 'empty'
 * 3. Try parseFloat; if result is finite number → 'number'
 * 4. Else if value (lowercased) is 'true' or 'false' → 'boolean'
 * 5. Else → 'string'
 *
 * This satisfies R2 type inference for CSV column profiling.
 */
export function inferType(value: string): 'number' | 'string' | 'boolean' | 'empty' {
  const trimmed = value.trim();

  if (trimmed === '') {
    return 'empty';
  }

  const parsed = parseFloat(trimmed);
  if (Number.isFinite(parsed)) {
    return 'number';
  }

  const lower = trimmed.toLowerCase();
  if (lower === 'true' || lower === 'false') {
    return 'boolean';
  }

  return 'string';
}
