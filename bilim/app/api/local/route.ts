import { NextResponse } from 'next/server'
import { enabled } from '../../provider'

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  if (enabled || !host || !/^((127\.0\.0\.1)|localhost)(:\d+)?$/.test(host) ||
      (origin !== 'http://' + host && origin !== 'https://' + host)) {
    return new Response(null, { status: 403 })
  }
  const form = await request.formData()
  const logout = form.get('action') === 'logout'
  const response = NextResponse.redirect(new URL(logout ? '/' : '/?join=1', origin), 303)
  response.cookies.set('bilim-demo', logout ? '' : crypto.randomUUID(), {
    httpOnly: true, sameSite: 'strict', path: '/', secure: origin.startsWith('https:'),
    maxAge: logout ? 0 : 60 * 60 * 24 * 30,
  })
  return response
}
