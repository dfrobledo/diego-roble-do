export async function onRequest(context: {
  request: Request
  next: () => Promise<Response>
}) {
  const { request, next } = context
  const url = new URL(request.url)

  if (url.pathname !== '/') return next()

  const cookie = request.headers.get('cookie') ?? ''
  const langCookie = cookie.match(/lang=(es|en)/)?.[1]
  if (langCookie) {
    return Response.redirect(new URL(`/${langCookie}/`, url), 302)
  }

  const country = request.headers.get('CF-IPCountry') ?? 'XX'
  const SPANISH = ['AR','BO','CL','CO','CR','CU','DO','EC','SV','GQ',
                   'GT','HN','MX','NI','PA','PY','PE','PR','ES','UY','VE']
  const lang = SPANISH.includes(country) ? 'es' : 'en'

  return Response.redirect(new URL(`/${lang}/`, url), 302)
}
