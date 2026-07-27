# Christopher Carbone Website — Astro + Cloudflare Workers

This replaces the plain HTML version with an Astro project configured for Cloudflare Workers Static Assets.

## Cloudflare dashboard settings

When connecting the GitHub repository in **Workers & Pages → Create application → Continue with GitHub**, use:

- **Project name:** `christopher-carbone-website`
- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`

Cloudflare reads `wrangler.jsonc` and publishes the generated `dist` folder.

## Replace the existing GitHub files

Delete the old repository files, then upload everything inside this folder to the repository root. You should see:

- `package.json`
- `astro.config.mjs`
- `wrangler.jsonc`
- `src/`
- `public/`

Do not upload the enclosing folder itself.

## Local commands

```bash
npm install
npm run dev
npm run build
```

## After deployment

In the Worker project, open **Settings → Domains & Routes → Add custom domain** and add:

`christopher-carbone.com`

Then add `www.christopher-carbone.com` if desired and redirect one version to the other.


## Contact form activation

The contact form posts to FormSubmit and sends submissions to `chris.carbone@gmail.com`. The first test submission triggers a verification email. Open that email and approve the form before public submissions will be delivered.

Do not use the form for confidential or clinical information.
