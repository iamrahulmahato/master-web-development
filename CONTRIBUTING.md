# Contributing

Thanks for helping. Most pull requests here are someone's first, so don't worry about getting everything perfect. This guide covers what a reviewer will check.

- [Before you start](#before-you-start)
- [Set up](#set-up)
- [Project rules](#project-rules)
- [Put it on the website](#put-it-on-the-website)
- [Open the pull request](#open-the-pull-request)
- [Improving an existing project](#improving-an-existing-project)

## Before you start

1. Look through the [issues](https://github.com/iamrahulmahato/master-web-development/issues) or open a new one describing your idea.
2. During programs such as GSSoC or Hacktoberfest, wait until the issue is assigned to you before you start. One issue per person at a time.
3. Check the [website](https://iamrahulmahato.github.io/master-web-development/) first. If a very similar project exists, improving it is often more useful than adding another copy.

## Set up

```bash
# fork on GitHub first, then:
git clone https://github.com/<your-username>/master-web-development.git
cd master-web-development
git checkout -b add-snake-game
```

To preview the website, run a static server in the repository root and open the address it prints:

```bash
npx serve .          # or: python -m http.server 8000
```

## Project rules

Every project lives in one folder inside `projects/`:

```text
projects/
└── snake-game/
    ├── index.html      the page people open
    ├── style.css
    ├── script.js
    ├── images/         if you need them
    └── README.md       what it does and, for full-stack projects, how to run it
```

- **Folder name:** lowercase words separated by dashes, such as `snake-game` or `weather-app`. No spaces, capitals or underscores.
- **Self-contained:** link only to files inside your own folder, using relative paths (`style.css`, `images/cat.png`). Don't link to files elsewhere in the repository and don't start paths with `/`.
- **Entry page:** call it `index.html`.
- **Libraries:** load them from a CDN such as jsDelivr or cdnjs. Don't commit `node_modules`.
- **Media:** compress images (WebP or JPEG, under 500 KB is a good target) and keep every file under 5 MB.
- **Full-stack projects** (Node, Python): include a `package.json` or `requirements.txt`, and put the setup commands in the folder's README.

### Not accepted

Hosting providers scan this site. The items below get it flagged or taken down, so pull requests that include them are closed:

- Clones of real brands or services (Amazon, Netflix, Instagram, banks…), and especially their login or sign-up pages
- Copies of commercial games, or their art, music and sound effects. Your own take on a classic idea is fine.
- API keys, tokens, passwords or other secrets. If a project needs a key, use a placeholder such as `YOUR_API_KEY` and explain in the README where to get one.
- Archives (`.zip`, `.rar`), executables, Flash files, and anything that downloads files to the visitor's computer
- Pages that redirect visitors to another site
- Generated or copied work that you didn't write and can't license under MIT

## Put it on the website

Open [`assets/js/projects.js`](assets/js/projects.js) and add one line for your project. Keep the list in alphabetical order by `slug`.

```js
{ slug: "snake-game", title: "Snake Game", desc: "Eat, grow, and don't hit your own tail.", cat: "games", tags: ["canvas"] },
```

| Field   | Required | What to write |
| ------- | -------- | ------------- |
| `slug`  | yes | Your folder name inside `projects/` |
| `title` | yes | The name shown on the card |
| `desc`  | yes | One sentence about what it does, under 120 characters |
| `cat`   | yes | One of `games`, `tools`, `visual`, `websites`, `generators`, `math`, `security`, `fullstack` |
| `tags`  | no  | Up to three things it teaches, such as `"canvas"`, `"fetch api"`, `"localStorage"`, `"three.js"` |
| `entry` | no  | Only if the page to open isn't `index.html` |
| `thumb` | no  | `true` if you added a thumbnail (see below) |
| `run`   | no  | `"local"` if it needs a server. The card then links to your code instead of a live demo. |

**Thumbnail (optional):** take a screenshot of your project, crop it to 16:10, export it as `assets/thumbnails/<slug>.webp` at 640×400, and add `thumb: true`. Without one, the website draws a cover from your title.

## Open the pull request

```bash
git add projects/snake-game assets/js/projects.js
git commit -m "Add Snake Game"
git push origin add-snake-game
```

On GitHub, open a pull request against `main` and fill in the template:

- a title such as `Add Snake Game` or `Fix score reset in Tetris`
- `Closes #123` to link the issue
- a screenshot or short recording

A maintainer reviews it and may ask for changes. Push more commits to the same branch to update the pull request.

## Improving an existing project

Bug fixes, accessibility fixes and better mobile layouts are all welcome. Keep the change focused on one project per pull request, and mention the folder name in the title.

## Other ways to contribute

GitHub Desktop works too: clone your fork, create a branch from the **Current Branch** menu, commit, then use **Push origin** and **Create Pull Request**.

## Code of conduct

Everyone taking part agrees to the [code of conduct](CODE_OF_CONDUCT.md). Be kind in reviews and issues, and remember that most people here are learning.
