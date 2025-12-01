import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring.
  // We recommend adjusting this value in production
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

  // Note: if you want to override the automatic release value, do not set a
  // `release` value here - use the environment variable `SENTRY_RELEASE`, so
  // that it will also get attached to your source maps

  // Enable debug mode in development
  debug: process.env.NODE_ENV === 'development',

  // Environment
  environment: process.env.NODE_ENV,

  // Filter out sensitive data
  beforeSend(event, hint) {
    // Don't send events in development
    if (process.env.NODE_ENV === 'development') {
      return null
    }

    // Filter out sensitive information
    if (event.request) {
      delete event.request.cookies
      delete event.request.headers
    }

    // Filter out user data
    if (event.user) {
      delete event.user.email
      delete event.user.ip_address
    }

    return event
  },

  // Ignore certain errors
  ignoreErrors: [
    // Database connection errors (handled by retry logic)
    'ECONNREFUSED',
    'ETIMEDOUT',
    // Supabase errors (logged separately)
    'PostgrestError',
  ],
})
