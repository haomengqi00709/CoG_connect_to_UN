/**
 * PM2 Ecosystem Config
 *
 * Three apps:
 *   sdg-api              — Main Express API server
 *   sdg-refresh-summary  — Refresh fast views every 10 minutes
 *   sdg-refresh-analytics— Refresh heavy analytics views every 6 hours
 *
 * Run:
 *   pm2 start ecosystem.config.cjs
 *   pm2 save
 */
module.exports = {
  apps: [
    {
      name: 'sdg-api',
      script: 'dist/server.js',
      instances: 1,
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env_production: {
        NODE_ENV: 'production',
      },
      error_file: 'logs/err.log',
      out_file: 'logs/out.log',
      log_file: 'logs/combined.log',
      kill_timeout: 5000,
    },
    {
      name: 'sdg-refresh-summary',
      script: 'dist/jobs/refreshViews.js',
      args: '--type=summary',
      instances: 1,
      autorestart: true,
      watch: false,
      // Restart cleanly after each successful run (exit 0)
      stop_exit_codes: [],
      // Every 10 minutes
      cron_restart: '*/10 * * * *',
      error_file: 'logs/refresh-summary-err.log',
      out_file: 'logs/refresh-summary-out.log',
    },
    {
      name: 'sdg-refresh-analytics',
      script: 'dist/jobs/refreshViews.js',
      args: '--type=analytics',
      instances: 1,
      autorestart: true,
      watch: false,
      stop_exit_codes: [],
      // Every 6 hours
      cron_restart: '0 */6 * * *',
      error_file: 'logs/refresh-analytics-err.log',
      out_file: 'logs/refresh-analytics-out.log',
    },
  ],
};
