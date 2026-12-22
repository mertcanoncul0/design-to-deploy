# 6. Deploy

Default route: private GitHub repository, then Cloudflare Workers static assets. Each push to `main` publishes the site. Any static host works if the user prefers another. Check the current free plan limits first.

Dashboards change. If the screen differs from these steps, ask for a screenshot and continue from what is really there.

## Before publishing

- `scripts/check.mjs` passes, and the manual lists up to stage 5 in [checks.md](checks.md) are done.
- The user has approved the content and any personal details.
- `wrangler.jsonc`, `_headers` and the Node version file are in the repository. See `assets/astro-cloudflare/`.
- `npx wrangler deploy --dry-run` succeeds. With `npx wrangler dev`, check a normal page, a trailing slash, a missing page and the headers.

## GitHub

Use `gh repo create <name> --private` after the user agrees, and push over SSH if it is set up. Confirm that no secret or build output is tracked. Commit with an address the user is happy to publish, such as GitHub's noreply address.

## Cloudflare, done by the user

1. **Workers & Pages → Create**, connect GitHub and choose the repository.
2. Project name must equal `name` in `wrangler.jsonc`. Build command `npm run build`. Deploy command `npx wrangler deploy`.
3. **Protect with Cloudflare Access stays off.** It puts a login in front of the public site.
4. **Deploy.**

## Address

**With a domain.** Its DNS must be on Cloudflare. The registrar can stay where it is: only the nameservers matter. Set this in `wrangler.jsonc` so it survives every deploy:

```jsonc
"workers_dev": false,
"preview_urls": false,
"routes": [{ "pattern": "example.com", "custom_domain": true }]
```

Turning off `workers_dev` matters. The test address contains the account's own subdomain, which the user may not want to show, and it is a second copy of the site. Mention this before the first deploy, not after. Check existing DNS records before attaching a domain that is already in use, especially MX records for email.

**Without a domain.** Keep `workers_dev` on, remove `routes`, use the `workers.dev` address as the site address everywhere, and delete its noindex rule from `_headers`.

## Settings on the domain

1. **SSL/TLS → Edge Certificates → Always Use HTTPS**: on. Without it, http serves a second copy.
2. Same page, **Minimum TLS Version**: 1.2.
3. `www`: in **DNS**, add a proxied `CNAME` from `www` to the root domain. Then **Rules → Redirect Rules**, template "Redirect from WWW to root", status 301, keep the query string. Until the rule is live, `www` shows error 522.

## Verify the live site

Run `scripts/check.mjs https://domain`. Confirm that the old test address no longer answers. A successful build message does not prove that the domain works, so open it.

## Search Console, done by the user

1. Add a **Domain** property and verify it with the TXT record in Cloudflare DNS.
2. Submit `https://domain/sitemap-index.xml`.
3. In URL Inspection, run the live test for the home page. This proves that Google itself can reach the site, which a request with a Googlebot name does not.
4. Request indexing for the home page and a few priority pages. There is a daily limit, and the sitemap covers the rest.

"Couldn't fetch" right after submission is common on a new site. Check that the sitemap opens and that the live test passes, then wait two or three days before changing anything.
