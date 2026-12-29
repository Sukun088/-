// Optional. Never use a service-role key in a browser.
export const provider = {
  url: (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, ''),
  key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '',
  recovery: process.env.NEXT_PUBLIC_ENABLE_RECOVERY === 'true',
}
export const enabled = Boolean(provider.url && provider.key)
