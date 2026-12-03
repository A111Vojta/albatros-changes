# Deploy to GitHub Pages

1. Create your new GitHub repository. A public repository works with GitHub Free Pages. Use `main` as the default branch.
2. Put the project files at the repository root. The root should contain `package.json` and `.github/workflows/pages.yml`. Commit the lockfile and public assets with the source.
3. Open the repository's **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to `main` or go to **Actions → Deploy ALBATROS to GitHub Pages → Run workflow** if the first push already happened. The workflow installs dependencies, runs the tests, builds the site and deploys the static output.
5. Open the URL reported by the deployment. A project repository uses `https://USERNAME.github.io/REPOSITORY/`. A repository named `USERNAME.github.io` uses `https://USERNAME.github.io/`. The workflow derives the matching Vite base path from the repository name.
6. Check the page over HTTPS. Confirm the Czech and English archive, server connection details, Discord link, map selector, and direct links to records.

Use `PAGES_BASE` to reproduce a repository path locally in PowerShell:

```powershell
$env:PAGES_BASE = '/albatros/'
npm run build
npm run preview
```

Open the printed preview URL with `/albatros/` if Vite displays the root address. To return to the root-path build, run `Remove-Item Env:PAGES_BASE` and rebuild.

See the [Vite GitHub Pages guide](https://vite.dev/guide/static-deploy.html#github-pages).
