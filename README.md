# TrustMyBot site

Source of [trustmy.bot](https://trustmy.bot), the home page of [tmb](https://github.com/trustmybot/tmb), served by GitHub Pages from `main` as is. Hand-written HTML, CSS and a little JavaScript: no framework, no build step, no external requests.

The page opens on a laptop. Scrolling moves the camera into a real task on tmb's dashboard, its checks, the review that failed it and the review that passed it. The problems tmb answers, a study result and the install commands follow.

| File | Purpose |
| --- | --- |
| `index.html` | The page: all its copy, the SEO and Open Graph tags, and the JSON-LD |
| `style.css` | Styles for the page and `404.html`, light or dark with the system setting |
| `main.js` | The scroll story, the operating system switch and the copy button |
| `vendor/` | GSAP 3.13.0 and its ScrollTrigger plugin, unmodified from the `gsap` npm package |
| `fonts/` | Inter variable, latin subset, from the `@fontsource-variable/inter` npm package, with its OFL licence |
| `images/dashboard-task.webp` | The dashboard screenshot on the laptop, with a local folder path removed |
| `og.png` | 1200x630 link preview: the page's headline and laptop |
| `favicon.svg` | Site icon, the same mark as in the navigation |
| `404.html` | Page served for unknown paths |
| `robots.txt`, `sitemap.xml` | Crawler hints |
| `CNAME` | Custom domain for GitHub Pages |

## The scroll story

The `shots` table at the top of `main.js` is the one place for camera stops: where each rests in the scroll, what part of the laptop it frames and how far the dashboard has scrolled. Each shot pairs with the `.caption` at the same position in `index.html`.

- **Without JavaScript**, or when `main.js` does not load, the story is a plain column: the styles that pin it apply only under the `scene` class on `<html>`.
- **On short screens**, such as a phone held sideways, the story is the same plain column. The height limit is `sceneFits`, set once in the head of `index.html`. It measures the small viewport height (`100svh`, or `100vh` in older browsers), so a phone's toolbars hiding or showing never switch the layout.
- **When a rotation or a window resize does switch it**, `main.js` keeps the reader at the same caption, or at the same share of the section they were in.
- **Without GSAP**, the scene follows the scroll position directly, with no smoothing.
- **With reduced motion**, the scene steps between still frames.
- **For screen readers**, the captions and verdicts are in reading order and stay available at every scroll position, because they are hidden with opacity only.

Fonts are the system's first; Inter loads only where there is no Apple system font.

## Updating

- Change `og.png` when the headline or the laptop changes: it is a 1200x630 render of the page's first screen.
- Set `lastmod` in `sitemap.xml` when the copy changes.
