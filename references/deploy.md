# 6. Deploy

Default route: private GitHub repository, then Cloudflare Workers static assets. Each push to `main` publishes the site. Any static host works if the user prefers another. Check the current free plan limits first.

Dashboards change. If the screen differs from these steps, ask for a screenshot and continue from what is really there.

## Before publishing

- The full review in [checks.md](checks.md) is done for this version, not for an earlier one.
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

If the repository is not in the list, the user must give Cloudflare's GitHub app access to it. Give all steps in one message with the exact values to type, and ask for one word when the build says "Success".

From now on **every push to `main` publishes the site.** Treat a push like publishing: full review first, then a clear yes from the user for this version. If a tool blocks the push, do not work around it. Tell the user what is waiting and ask.

## Address

**With a domain.** Its DNS must be on Cloudflare. The registrar can stay where it is: only the nameservers matter. Set this in `wrangler.jsonc` so it survives every deploy:

```jsonc
"workers_dev": false,
"preview_urls": false,
"routes": [{ "pattern": "example.com", "custom_domain": true }]
```

Turning off `workers_dev` matters. The test address contains the account's own subdomain, which the user may not want to show, and it is a second copy of the site. Mention this before the first deploy, not after. Check existing DNS records before attaching a domain that is already in use, especially MX records for email.

**Without a domain.** Keep `workers_dev` on, remove `routes`, use the `workers.dev` address as the site address everywhere, and delete its noindex rule from `_headers`.

## Right after the first deploy

These findings are normal on a new domain. They are not build errors, and only the settings below fix them:

| What the audit says | Setting |
|---|---|
| http does not redirect to https | Always Use HTTPS |
| TLS 1.0 or 1.1 is still accepted | Minimum TLS Version |
| www does not lead to the main address (ENOTFOUND) | DNS record and redirect rule |

Send the user the settings and the Search Console steps together, in this order, for this domain. When they say it is done, run the audit again. Do not take "done" as the result.

## Settings on the domain

1. **SSL/TLS → Edge Certificates → Always Use HTTPS**: on. Without it, http serves a second copy.
2. Same page, **Minimum TLS Version**: 1.2.
3. `www`: in **DNS**, add a proxied `CNAME` from `www` to the root domain. Then **Rules → Redirect Rules**, template "Redirect from WWW to root", status 301, keep the query string. Until the rule is live, `www` shows error 522. For about a minute after that, some requests redirect and others still fail, so test it several times before you call it broken.

## Verify the live site

In this order:

1. `scripts/live.mjs https://domain http://localhost:4321` waits until every page shows the new version and compares the text of all pages.
2. `scripts/check.mjs https://domain`.
3. Use the main tool in a real browser on the live address, with new values.

Cloudflare may add its own rules to `robots.txt`, for example against AI training robots. `live.mjs` reports this. Search robots stay allowed, but tell the user, because it is their decision (**Security → Bots** or **AI Crawl Control**, depending on the dashboard).

A computer that asked for the domain too early can keep "does not exist" for a while. If it does not open, ask a public DNS server (`dig @1.1.1.1 example.com`) and try a phone on mobile data before you change any setting.

Confirm that the old test address no longer answers. A successful build message does not prove that the domain works, so open it.

A new version reaches Cloudflare's servers one by one. For about a minute, a new page can ask for a script that the answering server does not have yet. Because of this:

- Do not add a long `Cache-Control` rule for scripts and styles in `_headers`. The rule also applies to the 404 answer, and that visitor's browser would keep the script as missing for a year. The default rule is safe, and unchanged files are not downloaded again.
- An audit during that minute reports missing scripts that are there a moment later. Run it again before you search for a fault.
- Wait until every page shows the new version, then open the key pages in a real browser and confirm that counters, calculators and menus work. A status of 200 does not show this.
- If a 404 was already served with a long cache time, publish the files under a new address, for example with `build.assets` in Astro.

## A warning about P-256 certificates

In December 2026 Cloudflare's dashboard began to mark some certificates as critical. Browsers and Windows stop accepting certificate chains with a P-256 authority key in February and March 2027. Cloudflare says it replaces the certificates **it manages** by 15 January 2027 and that nothing has to be done. Only someone who uploaded their own certificate must replace it. Do not let the user buy one because of the warning. Check the [announcement](https://blog.cloudflare.com/pq-your-domain/) first, since this will change.

## Search Console, done by the user

1. Add a **Domain** property and verify it with the TXT record in Cloudflare DNS.
2. Submit `https://domain/sitemap-index.xml`.
3. In URL Inspection, run the live test for the home page. This proves that Google itself can reach the site, which a request with a Googlebot name does not.
4. Request indexing for the home page and a few priority pages. There is a daily limit, and the sitemap covers the rest.

"Couldn't fetch" or "0 discovered pages" right after submission is common on a new site. Check that the sitemap opens and that the live test passes, then wait two or three days before changing anything.
