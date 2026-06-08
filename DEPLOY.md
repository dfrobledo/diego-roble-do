# Deployment Guide — diego.roble.do

## First-time setup

1. Acquire `roble.do` at nic.do

2. Add roble.do to Cloudflare:
   - Go to dash.cloudflare.com → Add a site → roble.do
   - Update nameservers at nic.do to Cloudflare's nameservers

3. Authenticate Wrangler:
   ```
   npx wrangler login
   ```

4. Create the Pages project:
   ```
   npx wrangler pages project create diego-roble-do
   ```

## Deploy

```
npm run build
npx wrangler pages deploy dist --project-name diego-roble-do
```

This deploys to: `https://diego-roble-do.pages.dev`

## Custom domain

In Cloudflare Dashboard → Workers & Pages → diego-roble-do → Custom Domains:
- Add `diego.roble.do`
- Cloudflare auto-provisions SSL and configures DNS

## roble.do redirect

The `public/_redirects` file handles `roble.do → diego.roble.do` at the Cloudflare Pages level.

For the root roble.do domain redirect to work, also add a Cloudflare Redirect Rule in the roble.do zone:
- Match: hostname is `roble.do`  
- Action: redirect to `https://diego.roble.do` (301)

## Family subdomains (future)

Each family member gets their own independent Cloudflare Pages deploy:
- `ana.roble.do` → pages project `ana-roble-do`
- `juanse.roble.do` → pages project `juanse-roble-do`

No shared infrastructure. Each subdomain is completely independent.

## Content to update before launch

- [ ] Replace `public/assets/profile.svg` with real photo (400×400px minimum, JPG or PNG)
- [ ] Add teaching philosophy to `src/pages/es/academia.astro` and `src/pages/en/academia.astro`
- [ ] Verify all external links work (LinkedIn, Flickr, YouTube, Instagram, Veil Nebula site)
