# Daubeney Cardiac Z-Score Calculator

A browser-agent adaptive web application implementing the **Daubeney et al. (1999)** log-normal BSA cardiac structure z-score nomogram (Table 1D-2), with Du Bois BSA calculation, reverse z-score lookup, interactive nomogram curves, and inline clinical reference explanations.

Because all calculations run entirely in the browser with no backend or API keys required, this app can be hosted **100% free** on static hosting platforms.

## Free Hosting on GitHub Pages (Included)

This repository already includes a relative Vite base path (`base: './'`) and an automated GitHub Actions deployment workflow (`.github/workflows/deploy.yml`).

1. Export or push this project to a public GitHub repository (with default branch `main`).
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push a commit (or click **Actions → Deploy to GitHub Pages → Run workflow**).
5. Your live URL will appear at `https://<your-username>.github.io/<repository-name>/`.

## Other Free Hosting Options

- **Cloudflare Pages** (free unlimited bandwidth): Connect your GitHub repo with build command `npm run build` and output directory `dist`.
- **Netlify** (drag-and-drop or Git): Run `npm run build` locally and drag the `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or connect your GitHub repo.
- **Vercel**: Import the GitHub repository; Vite (`npm run build` → `dist`) is detected automatically.

## Local Development

```bash
npm install
npm run dev
```
