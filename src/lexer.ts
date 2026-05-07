/**
 * CSV lexer — pure function that parses CSV content into a 2D array of strings.
 *
 * Handles:
 * - Quoted fields (fields enclosed in double quotes)
 * - Escaped quotes within quoted fields ("" → ")
 * - Newlines within quoted fields
 * - Empty cells (consecutive delimiters)
 * - CRLF and LF line endings
 *
 * @param content  Raw CSV string
 * @param delimiter Field delimiter (default: ',')
 * @returns 2D array of strings, one row per line
 */
export function parseCsv(content: string, delimiter: string = ','): string[][] {
  if (content.length === 0) {
    return [];
  }

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;
  let i = 0;

  while (i < content.length) {
    const char = content[i];

    if (inQuotes) {
      if (char === '"') {
        // Look ahead to see if this is an escaped quote ("") or end of quoted field
        if (i + 1 < content.length && content[i + 1] === '"') {
          // Escaped quote: add one quote character, skip the next
          currentField += '"';
          i += 2;
          continue;
        } else {
          // End of quoted field
          inQuotes = false;
          i += 1;
          continue;
        }
      } else {
        // Regular character inside quotes (including newlines)
        currentField += char;
        i += 1;
        continue;
      }
    }

    // Not in quotes
    if (char === '"') {
      // Start of quoted field
      inQuotes = true;
      i += 1;
      continue;
    }

    if (char === delimiter) {
      // End of field
      currentRow.push(currentField);
      currentField = '';
      i += 1;
      continue;
    }

    if (char === '\r') {
      // CRLF: skip \r, let the next iteration handle \n as line break
      i += 1;
      continue;
    }

    if (char === '\n') {
      // End of row
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i += 1;
      continue;
    }

    // Regular character
    currentField += char;
    i += 1;
  }

  // Handle the last field/row (content may not end with newline)
  // If we were inside a quoted field that never closed, treat remaining as field content
  currentRow.push(currentField);
  rows.push(currentRow);

  return rows;
}
