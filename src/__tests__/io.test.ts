import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import { PassThrough } from 'node:stream';

// We'll import the module under test after setting up mocks
// But first, we need to mock process.argv and process.stdin

function mockProcessArgv(args: string[]): void {
  Object.defineProperty(process, 'argv', {
    value: ['/usr/bin/node', '/path/to/script', ...args],
    configurable: true,
  });
}

function mockStdin(isTTY: boolean, data?: string): PassThrough {
  const stdin = new PassThrough();
  (stdin as any).isTTY = isTTY;

  if (data !== undefined) {
    // Schedule the data to be written after the reader attaches listeners
    setImmediate(() => {
      stdin.write(data);
      stdin.end();
    });
  }

  return stdin;
}

describe('getCsvContent', () => {
  let originalArgv: string[];
  let originalStdin: typeof process.stdin;

  beforeEach(() => {
    originalArgv = process.argv;
    originalStdin = process.stdin;
  });

  afterEach(() => {
    Object.defineProperty(process, 'argv', {
      value: originalArgv,
      configurable: true,
    });
    Object.defineProperty(process, 'stdin', {
      value: originalStdin,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it('R1: File path arg triggers fs.createReadStream', async () => {
    mockProcessArgv(['test.csv']);

    const mockStream = new PassThrough();
    const createReadStreamSpy = vi
      .spyOn(fs, 'createReadStream')
      .mockReturnValue(mockStream as any);

    // Schedule data to be written
    setImmediate(() => {
      mockStream.write('name,age\nAlice,30\nBob,25');
      mockStream.end();
    });

    const { getCsvContent } = await import('../io.js');
    const result = await getCsvContent();

    expect(createReadStreamSpy).toHaveBeenCalledWith('test.csv', { encoding: 'utf-8' });
    expect(result).toBe('name,age\nAlice,30\nBob,25');
  });

  it('R1: No arg + piped stdin reads from stdin', async () => {
    mockProcessArgv([]);

    const stdinMock = mockStdin(false, 'col1,col2\nval1,val2\nval3,val4');
    Object.defineProperty(process, 'stdin', {
      value: stdinMock,
      configurable: true,
    });

    const { getCsvContent } = await import('../io.js');
    const result = await getCsvContent();

    expect(result).toBe('col1,col2\nval1,val2\nval3,val4');
  });

  it('R1: No arg + TTY stdin shows usage error', async () => {
    mockProcessArgv([]);

    const stdinMock = mockStdin(true);
    Object.defineProperty(process, 'stdin', {
      value: stdinMock,
      configurable: true,
    });

    const exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => {
      // Do not actually exit
    }) as any);
    const stderrSpy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);

    const { getCsvContent } = await import('../io.js');
    await getCsvContent();

    expect(stderrSpy).toHaveBeenCalled();
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  it('R1: Invalid file path rejects with error', async () => {
    mockProcessArgv(['nonexistent.csv']);

    // Let the real fs.createReadStream throw ENOENT
    vi.spyOn(fs, 'createReadStream').mockImplementation(() => {
      const stream = new PassThrough();
      setImmediate(() => {
        stream.destroy(new Error('ENOENT: no such file or directory') as any);
      });
      return stream as any;
    });

    const { getCsvContent } = await import('../io.js');

    await expect(getCsvContent()).rejects.toThrow(/File not found/);
  });
});
