# Christopher Carbone Website

Astro site deployed through Cloudflare Workers static assets.

## Add a new essay

1. Duplicate an existing `.md` file in `src/pages/essays/`.
2. Change the frontmatter and essay text.
3. Commit to GitHub.
4. Cloudflare rebuilds and deploys automatically.

The Essays index is generated automatically from the Markdown files.

## Contact form

The homepage form sends to `chris.carbone@gmail.com` through FormSubmit. The first live submission triggers an activation email from FormSubmit. Approve it once, then submit a second test.

Do not invite confidential or clinical information through this form.

## Commands

- `npm install`
- `npm run dev`
- `npm run build`
- `npm run deploy`
