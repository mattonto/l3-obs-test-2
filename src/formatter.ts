/**
 * Column summary type representing inferred data type distribution for a single CSV column.
 */
export interface ColumnSummary {
  /** The column header name */
  name: string;
  /** Total number of non-header rows */
  totalRows: number;
  /** Count of values that are valid numbers */
  numberCount: number;
  /** Count of values that are non-empty strings (not numbers, not booleans) */
  stringCount: number;
  /** Count of values that are boolean-like (true/false/yes/no/1/0, case-insensitive) */
  booleanCount: number;
  /** Count of empty/missing values */
  emptyCount: number;
}

/**
 * Formats a single column summary into a line like:
 *   column_name: total rows: N, type counts: {number: X, string: Y, boolean: Z, empty: W}
 *
 * @param column - The column summary to format
 * @returns A single formatted line (no trailing newline)
 */
export function formatColumnLine(column: ColumnSummary): string {
  const { name, totalRows, numberCount, stringCount, booleanCount, emptyCount } = column;
  return `${name}: total rows: ${totalRows}, type counts: {number: ${numberCount}, string: ${stringCount}, boolean: ${booleanCount}, empty: ${emptyCount}}`;
}

/**
 * Formats an array of column summaries into the final output string.
 * Each column appears on its own line, and a trailing newline is appended.
 *
 * @param columns - Array of column summaries to format
 * @returns The fully formatted output string with trailing newline
 */
export function formatSummary(columns: ColumnSummary[]): string {
  if (columns.length === 0) {
    return '\n';
  }

  const lines = columns.map(formatColumnLine);
  return lines.join('\n') + '\n';
}
