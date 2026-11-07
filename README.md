# Yiwen Chen — academic website

GitHub Pages source for `YiwenChenXXX.github.io`, using Jekyll with a custom academic portfolio layout. Content is maintained in Markdown and YAML. The shared HTML templates in `_layouts/` generate the site; you normally do not need to edit them.

## Edit the website

| File | Purpose |
| --- | --- |
| `index.md` | Homepage introduction |
| `_data/profile.yml` | Major, concentration, minor, project summaries, GitHub link |
| `projects/*.md` | Detailed research and coursework pages |
| `_config.yml` | Name, description, site URL |
| `assets/css/style.scss` | Fonts, colors, spacing, responsive layout |
| `Gemfile` | GitHub Pages dependencies for local builds |

## First upload

Create a repository named **YiwenChenXXX.github.io** under **YiwenChenXXX**. Upload the contents of this folder to the root of the `main` branch. Do not upload the enclosing folder as an extra directory.

Keep Pages disabled until you want the website publicly accessible.

## Publish when ready

In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, select **main**, and select **/ (root)**. Save, then check the Pages build result. The expected URL is `https://yiwenchenxxx.github.io/`; it is not live until Pages deployment succeeds.

GitHub documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Local preview

With Ruby and Bundler installed:

```sh
bundle install
bundle exec jekyll serve
```

Open the local URL printed by Jekyll.

## Content

The current version includes the confirmed Georgia Tech major, concentration, and minor. UF appears only as a research affiliation. Add a CV, photograph, or email only when ready. The private research repository is intentionally not linked.
