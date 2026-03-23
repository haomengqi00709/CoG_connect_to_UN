/**
 * Load Test routes — wraps Apache Benchmark (ab) for web use.
 * Base path: /api/load-test
 *
 * Requires a valid JWT with user_type = 'ADMIN'.
 * ab must be installed on the server: `sudo apt-get install apache2-utils`
 *
 * @author Nishitha Thatha Anil
 */
import express, { Request, Response, NextFunction, Router } from 'express';
const router: Router = express.Router();
import { spawn, ChildProcess } from 'child_process';
import os from 'os';
import path from 'path';
import fs from 'fs';
import authenticate from '../middleware/authenticate.js';

// Hard limits — prevent runaway tests from killing the server
const MAX_REQUESTS = 10000;
const MAX_CONCURRENCY = 500;
const MAX_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes

// Concurrent-run lock — only one test at a time
let activeProc: ChildProcess | null = null;

// Middleware: require ADMIN user_type
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.user?.userType !== 'ADMIN') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
}

// POST /api/load-test/run
router.post('/run', authenticate, requireAdmin, (req: Request, res: Response) => {
  const { args, postBody } = req.body;

  if (!Array.isArray(args) || args.length === 0) {
    return res.status(400).json({ success: false, message: 'args array is required' });
  }

  if (activeProc) {
    return res
      .status(429)
      .json({ success: false, message: 'A test is already running. Wait for it to finish.' });
  }

  // Enforce hard caps on -n and -c flags
  const resolvedArgs = [...args];
  for (let i = 0; i < resolvedArgs.length; i++) {
    if (resolvedArgs[i] === '-n' && resolvedArgs[i + 1]) {
      const n = parseInt(resolvedArgs[i + 1]);
      if (n > MAX_REQUESTS) {
        resolvedArgs[i + 1] = String(MAX_REQUESTS);
      }
    }
    if (resolvedArgs[i] === '-c' && resolvedArgs[i + 1]) {
      const c = parseInt(resolvedArgs[i + 1]);
      if (c > MAX_CONCURRENCY) {
        resolvedArgs[i + 1] = String(MAX_CONCURRENCY);
      }
    }
  }

  // Write postBody to temp file if provided
  let tempFile = null;
  if (postBody) {
    tempFile = path.join(os.tmpdir(), `ab_post_body_${Date.now()}.txt`);
    try {
      fs.writeFileSync(tempFile, postBody, 'utf8');
    } catch (e: unknown) {
      return res
        .status(500)
        .json({ success: false, message: `Failed to write post body: ${(e as Error).message}` });
    }
    for (let i = 0; i < resolvedArgs.length; i++) {
      if (resolvedArgs[i] === '/tmp/ab_post_body.txt') resolvedArgs[i] = tempFile;
    }
  }

  const cleanup = () => {
    activeProc = null;
    if (tempFile) {
      try {
        fs.unlinkSync(tempFile);
      } catch (_) {
        // ignore cleanup errors
      }
    }
  };

  let output = '';
  let errors = '';

  const proc = spawn('ab', resolvedArgs);
  activeProc = proc;

  // Hard timeout kill
  const timer = setTimeout(() => {
    proc.kill('SIGTERM');
  }, MAX_TIMEOUT_MS);

  proc.stdout!.on('data', (d: Buffer) => {
    output += d.toString();
  });
  proc.stderr!.on('data', (d: Buffer) => {
    errors += d.toString();
  });

  proc.on('close', (code: number | null) => {
    clearTimeout(timer);
    cleanup();
    res.json({ success: code === 0, output, errors });
  });

  proc.on('error', (err: unknown) => {
    clearTimeout(timer);
    cleanup();
    res.status(500).json({
      success: false,
      output: '',
      errors:
        (err as NodeJS.ErrnoException).code === 'ENOENT'
          ? 'ab not found. Install with: sudo apt-get install apache2-utils'
          : (err as Error).message,
    });
  });
});

// GET /api/load-test/check — check if ab is installed (admin only)
router.get('/check', authenticate, requireAdmin, (req: Request, res: Response) => {
  const proc = spawn('ab', ['-V']);
  let version = '';
  proc.stdout!.on('data', (d: Buffer) => {
    version += d.toString();
  });
  proc.stderr!.on('data', (d: Buffer) => {
    version += d.toString();
  });
  proc.on('close', () => {
    const match = version.match(/Version\s+([\d.]+)/i);
    res.json({ found: true, version: match ? match[1] : version.split('\n')[0].trim() });
  });
  proc.on('error', () => {
    res.json({ found: false, version: '' });
  });
});

export default router;
