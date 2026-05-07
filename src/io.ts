import fs from 'node:fs';

/**
 * Reads CSV content from either a file path (process.argv[2]) or stdin.
 *
 * R1 input acquisition logic:
 * - If process.argv[2] is provided, treat it as a file path and read via fs.createReadStream.
 * - If no argument and stdin is not a TTY (i.e., data is piped), accumulate stdin data.
 * - If no argument and stdin is a TTY (no pipe), print usage and exit with error.
 *
 * @returns A promise that resolves to the full CSV string content.
 * @throws If the file path does not exist or cannot be read.
 */
export async function getCsvContent(): Promise<string> {
  const filePath = process.argv[2];

  if (filePath) {
    return readFile(filePath);
  }

  // No file path argument — check if stdin has piped data
  if (process.stdin.isTTY) {
    printUsage();
    process.exit(1);
  }

  return readStdin();
}

/**
 * Reads the entire content of a file using fs.createReadStream.
 *
 * @param filePath - Path to the CSV file.
 * @returns A promise that resolves to the file content as a string.
 * @throws If the file cannot be read (ENOENT, permission error, etc.).
 */
function readFile(filePath: string): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];

    const stream = fs.createReadStream(filePath, { encoding: 'utf-8' });

    stream.on('data', (chunk: string | Buffer) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf-8'));
    });

    stream.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf-8'));
    });

    stream.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'ENOENT') {
        reject(new Error(`File not found: ${filePath}`));
      } else {
        reject(new Error(`Error reading file: ${err.message}`));
      }
    });
  });
}

/**
 * Accumulates data from process.stdin until the stream ends.
 *
 * @returns A promise that resolves to the full stdin content as a string.
 */
function readStdin(): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];

    process.stdin.setEncoding('utf-8');

    process.stdin.on('data', (chunk: string) => {
      chunks.push(Buffer.from(chunk, 'utf-8'));
    });

    process.stdin.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf-8'));
    });

    process.stdin.on('error', (err: Error) => {
      reject(new Error(`Error reading stdin: ${err.message}`));
    });
  });
}

/**
 * Prints usage information to stderr.
 */
function printUsage(): void {
  const usage = `Usage: csv-column-summary [path/to/file.csv]

Reads a CSV file with headers and prints a summary of each column,
including column name, row count, and inferred data type distribution.

If no file path is provided, reads CSV data from stdin.
`;
  process.stderr.write(usage);
}
