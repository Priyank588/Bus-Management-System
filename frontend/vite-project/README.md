# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

## If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# Deployment

Recommended quick options to publish the frontend:

- Netlify (easy):

  1.  Create a new site on Netlify and connect your GitHub repo, or drag & drop the `build` folder from a local machine into Netlify's "Sites" page.
  2.  If connecting the repo, set the build command to `npm run build` and publish directory to `build`. The repository already contains `netlify.toml`.

- Vercel (recommended for React):

  1.  Sign in to Vercel and import your GitHub repo.
  2.  Use the default `npm run build` and `build` as the output directory.

- GitHub Pages (automated):
  1.  Add this repository to GitHub and push your `main` branch.
  2.  The included GitHub Actions workflow `./.github/workflows/deploy.yml` will build and publish the `build` folder to GitHub Pages automatically on push to `main`.
  3.  Ensure `GITHUB_TOKEN` is available (this is provided automatically by GitHub Actions).

Notes:

- If you deploy to Netlify/Vercel, set any required environment variables (for example `REACT_APP_API_URL`) in the site settings.
- For production, consider proxying Nominatim/Overpass calls and securing your API keys.
