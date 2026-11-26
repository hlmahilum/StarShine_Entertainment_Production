# StarShine Entertainment Production

Next.js App Router website and administrator dashboard for Filipino concerts, comedy tours and cultural events in Australia. The public site reads from PostgreSQL when configured. A local preview without PostgreSQL uses the verified event and artist records in the source. Submissions and admin sign-in require a database.

## Run locally

1. Install an LTS release of Node.js that satisfies the package's Node 22.12+ requirement. Vercel and local development should use the same Node major. Verify with `node -v` and `npm -v`. [Node.js downloads](https://nodejs.org/en/download)
2. Install the locked dependencies with `npm ci`.
3. Create a PostgreSQL project in Neon. Open **Connect** and copy a pooled URL for the app and a direct URL for migrations. Keep the connection strings, including their SSL parameters, private. [Neon Prisma guide](https://neon.com/docs/guides/prisma)
4. Copy `.env.example` to `.env`. Set `DATABASE_URL` to the pooled connection string and `DIRECT_URL` to the direct connection string. Set `AUTH_SECRET` to a securely generated random secret, such as the output of `node -p "require('node:crypto').randomBytes(32).toString('base64url')"`. Use a private email and strong password for `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The password must contain at least 14 characters and fit within 72 UTF-8 bytes. Keep `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` at `http://localhost:3000` for local work.
5. Generate the Prisma client with `npm run db:generate`.
6. Apply the checked-in database migrations with `npm run db:migrate`.
7. Create the first administrator and load the verified events, artists, categories, hero, and default settings with `npm run db:seed`. Repeating the command with the same email preserves the administrator password and existing content. Reset a password from **Users** when signed in as a super administrator.
8. Start development with `npm run dev`.
9. Open [the public site](http://localhost:3000).
10. Sign in at [the admin dashboard](http://localhost:3000/admin/dashboard). A super administrator can create content administrators from **Users**.

Run `npm run check` for TypeScript checks. Use `npm run build` followed by `npm run start` to exercise the production server locally. The build generates the Prisma client and uses Webpack. The Auth.js App Router integration uses a pinned v5 beta release.

## Media and email

- In **Cloudinary**, create or select an environment and copy the cloud name, API key and API secret to the corresponding environment variables. The dashboard accepts JPEG, PNG, WebP, MP4 or WebM assets up to 3.8 MB per file. Upload larger assets in the Cloudinary Media Library and paste their secure delivery URLs into the editor. Gallery bulk upload processes up to 30 images per batch. Add captions and reorder photos in **Media Gallery → Gallery Photos** after selecting an album. Use authorised assets and descriptive captions. [Cloudinary Node.js setup](https://cloudinary.com/documentation/node_integration)
- In **Resend**, verify your sending domain and create an API key. Configure `RESEND_API_KEY`, `EMAIL_FROM` with a verified sender such as `StarShine <hello@example.com>`, and `NOTIFICATION_EMAIL` for the team inbox. The contact and sponsorship forms save records before attempting email delivery. Review the inquiries module for submissions and review server logs if delivery fails. [Resend Node.js setup](https://resend.com/docs/send-with-nodejs)
- Newsletter subscriptions use email confirmation. The subscriber CSV includes subscription status and individual unsubscribe links for active subscribers. Include each recipient's link and the required sender identification in every marketing email. Refresh audience data before sending and apply unsubscribe requests received through other channels in the dashboard. [ACMA spam guidance](https://www.acma.gov.au/avoid-sending-spam)
- Use the demo fallback only for preview. Newsletter submissions require Resend, the database and an authentication secret. Review every email using a test inbox before launch.

## Deploy to Vercel

1. Create a GitHub repository. From the project directory run `git init`, `git add .`, `git commit -m "Initial StarShine website"`, `git branch -M main`, `git remote add origin <your-repository-url>`, and `git push -u origin main`. The ignore file keeps local credentials, dependencies, build outputs and ZIPs out of Git.
2. In Vercel, select **Add New → Project**, import the repository and select **Next.js**. Keep the root at this project and use `npm run build`. Select your Node LTS version in project settings. [Vercel builds](https://vercel.com/docs/builds)
3. Create a separate Neon production branch or project and configure the pooled `DATABASE_URL` and direct `DIRECT_URL` under **Environment Variables** in the Vercel production environment. Use a separate database and authentication secret for previews. [Vercel environment variables](https://vercel.com/docs/environment-variables)
4. Configure the production `AUTH_SECRET`, `AUTH_URL` and `NEXT_PUBLIC_SITE_URL`. Both URLs must match the canonical HTTPS origin. Add the Cloudinary and Resend settings. Bootstrap credentials are only needed in the secure environment where the seed runs.
5. Before deploying, use a secure local `.env` or a CI environment configured for the production database and run `npm ci`, `npm run db:migrate`, and `npm run db:seed`. Keep schema migrations in source control and apply new migrations before deploying code that needs them. Limit access to the production migration URL.
6. Deploy and inspect the build logs. Add the custom domain under Vercel project **Settings → Domains** and add the DNS records shown by Vercel. After domain verification, check HTTPS and redirect aliases to your canonical domain. Redeploy after setting the final URLs. [Vercel domain setup](https://vercel.com/docs/domains/set-up-custom-domain)
7. Sign in on the production domain. Confirm the public business contact details and ticket links. Upload the approved logo, event art and artist photos, add the verified Messenger URL, and review mission, vision and policy copy. Verify the updated pages on desktop and mobile.
8. Run a test of a contact inquiry, sponsorship inquiry, confirm/unsubscribe flow, photo upload, role restrictions and ticket handoff. Check that the sitemap uses the production domain.

## Initial content and operations

- The initial dataset contains Kilig Classics in Melbourne and four Tanging Ina Nyo tour stops. Each stop has a separate event record for independent venue, time, pricing, status and ticket-link edits. Set date/time values in venue-local time using an IANA zone. The app calculates status from UTC instants and renders event times in the venue zone. Use the status editor for cancellations, postponements and sold-out events. Humanitix remains the source of live inventory and handles payment. [Official Humanitix host](https://events.humanitix.com/host/starshine-entertainment-production)
- For articles, leave a blank line between paragraphs, write headings as `## Heading`, bold as `**text**`, lists as lines beginning with `- `, and links as `[label](https://example.com)`. Only published articles with a reached publication date are public.
- Upload approved artist photos and event art in the dashboard. The initial concert imagery is generated for the website and does not document a specific StarShine production. Add sponsor, gallery and curated social content as the business approves it.
- Review the editable privacy, site and ticket terms against your actual practices and obligations before launch. [OAIC privacy policy guidance](https://www.oaic.gov.au/privacy/your-privacy-rights/your-personal-information/what-is-a-privacy-policy) · [ACCC event ticket guidance](https://www.accc.gov.au/consumers/buying-products-and-services/buying-tickets-to-events)
- The content role can manage events, artists, galleries, news and sponsors and can view/export inquiries. The super administrator role also manages inquiry status, subscribers, administrator users and settings. Account deactivation, role changes and password resets invalidate existing sessions.
