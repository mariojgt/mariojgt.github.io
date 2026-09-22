# Mario Tarosso — Portfolio

A responsive, liquid-glass portfolio for **https://mariojgt.github.io/**, featuring The Dev Realm, Feather Engine, and Feather Terminal.

Plain HTML, CSS, and a small progressive-enhancement script. No build step, package installation, API keys, or backend is required. Fonts, product images, icons, and social artwork are hosted locally.

## Preview

From this directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open **http://127.0.0.1:4173/**. On systems where Python is named `python`, use that command instead.

## Publish to GitHub Pages

1. Commit and push the site files to this repository's `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**. Save.
4. Wait for the Pages deployment to complete, then open **https://mariojgt.github.io/**.

The `.nojekyll` file enables plain static hosting. The old `mario-tarosso-portfolio.html` address redirects to the homepage, and `404.html` supplies the missing-page design.

If Pages is already configured to publish from `main` at the root, pushing the changes is sufficient. See [GitHub's Pages publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

**Custom domain:** the canonical URL, social image URLs, and structured data are currently configured for `https://mariojgt.github.io/`. If you change domains, update `index.html`, the canonical URL in `mario-tarosso-portfolio.html`, `robots.txt`, `sitemap.xml`, and `BASE` in `scripts/check_site.py`. Add your domain through GitHub Pages settings. The three featured project domains remain external project links.

## Edit the site

| File                       | Purpose                                                                          |
| -------------------------- | -------------------------------------------------------------------------------- |
| `index.html`               | Content, project links, SEO metadata, and JSON-LD structured data                |
| `assets/styles/main.css`   | Glass surfaces, typography, responsive layouts, and reduced-motion styles        |
| `assets/scripts/main.js`   | Copy email, current navigation section, subtle pointer movement, and footer year |
| `assets/images/`           | Optimised WebP project imagery and the PNG sharing card                          |
| `assets/favicon.svg`       | Original monogram; PNG variants cover browser and device icons                   |
| `scripts/social-card.html` | Editable source for the social sharing image                                     |
| `scripts/check_site.py`    | Dependency-free pre-publish checks                                               |

Main navigation, content, contact links, and project/experience disclosures work without JavaScript. The copy button appears only when the browser supports secure clipboard access. Reduced motion is respected; the glass design has a fallback for browsers without backdrop blur.

The contact address is `mariojgt2@gmail.com`. Professional history and dates were retained from the original portfolio; edit the experience section when they change.

## SEO and sharing

Includes a descriptive title and description, canonical URL, robots rules, XML sitemap, Open Graph and Twitter/X large-card metadata, and Person, WebSite, ProfilePage, and project-list structured data.

The social card is **`assets/images/og-portfolio.png` (1200 × 630)**. It uses an absolute public URL in the metadata, so sharing previews can fetch it after deployment. To update the artwork, edit `scripts/social-card.html`, open it on the local server in a 1200 × 630 viewport, wait for fonts/images, and capture the viewport to replace the PNG. Social networks may cache previews after a deployment.

Run the static checks before publishing:

```sh
python3 scripts/check_site.py
```

## Asset sources

Project imagery is stored locally from the project websites:

- The Dev Realm: `https://thedevrealm.com/assets/illustrations/main.png`
- Feather Engine: `https://feather-engine.com/media/glass-playground-scene.jpg`
- Feather Terminal: `https://www.featherterminal.com/assets/shots/workspace.webp`
- Profile photo: Mario's existing public GitHub avatar (`https://avatars.githubusercontent.com/u/7347012`).

Manrope is self-hosted under the SIL Open Font License; see `assets/fonts/OFL.txt`. Site icons and the social card layout were created for this portfolio. Product imagery and branding remain with their respective owners.
