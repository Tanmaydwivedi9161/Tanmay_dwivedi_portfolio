# Tanmay Dwivedi Portfolio

Portfolio of Tanmay Dwivedi, AI Instructor and Software Development Mentor. Explore AI, Python, and full-stack projects, teaching highlights, and mentoring experience.

## Deploy on Vercel

1. Extract the ZIP and upload the contents of the `tanmay-portfolio` folder to the root of your GitHub repository. Keep `vercel.json` beside `index.html`.
2. In Vercel, select **Add New → Project**, import the repository, and click **Deploy**. The included configuration sets the build command and output directory. If the dashboard asks for a framework preset, select **Other**.
3. Open the Vercel URL and check the homepage and gallery.

[Import a Git repository on Vercel](https://vercel.com/docs/git)

## Connect a custom domain

In the Vercel project, open **Settings → Domains** and add your domain. Follow Vercel's DNS instructions at your domain provider. After the domain is verified, redeploy so the canonical URL, social image, and sitemap use the production domain.

Vercel provides the production domain to the build automatically. If you have multiple domains and prefer a specific canonical URL, set the optional `PORTFOLIO_URL` project environment variable to your preferred HTTPS URL and redeploy.

[Vercel custom domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain)

## Preview or edit

Open `index.html` to preview the portfolio locally. Run `node scripts/prepare-vercel.mjs` to generate the static files in `_site/`. The build uses Node.js and requires no packages.

Edit the page content and contact links in `index.html`, the styling in `styles.css`, and the optional YouTube link in `site.js`. Photos and videos are in `teaching-media/`. Review the included classroom media before publishing to a public domain.
