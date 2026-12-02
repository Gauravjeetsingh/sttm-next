![SikhiToTheMax's logo](/public/assets/images/sttm_logo.png)

# SikhiToTheMax Website

Originally developed by SHARE Charity UK, SikhiToTheMax has become a defacto standard for Keertans and gurdwaras around the world to display Gurbani on screens for Sangat to join into the depth of Gurbani and translations.

SikhiToTheMax is now developed by Khalis Foundation as Seva to the Panth and Khalis Foundation is working hard to ensure it lives up to its name.
Khalis Foundation Sevadaars are currently building the newer version of the SikhiToTheMax website using modern web technologies.

Website: http://www.SikhiToTheMax.org

Developer: Khalis Foundation and Sevadars (see committers for more details)

Acknowledgements: Bhai Tarsem Singh UK, SHARE UK, Khalis Foundation, Khalsa Foundation UK, Dr. Sant Singh Khalsa, Dr. Kulbir Singh Thind

Powered by [<img height="30" src="http://www.banidb.com/wp-content/uploads/2018/03/full-banidb-logo.png">](http://banidb.com)

## Tech stack

- **[Next.js 15](https://nextjs.org/)** (React 18) — the app is a Next.js project (`next dev` / `next build` / `next start`).
- **`@khalisfoundation/sikhi-ui`** — the Khalis design system, developed in a **separate repo** ([khalis-design-system](https://github.com/KhalisFoundation/khalis-design-system)) and installed as a **private npm package**.

## Requirements

| Tool | Version | Notes |
|---|---|---|
| **Node** | **22.x** | Pinned in `.nvmrc`; `nvm use` picks it up |
| **npm** | **10 or newer** | Ships with Node 22 (tested with npm 11.x) |
| git, [nvm](https://github.com/nvm-sh/nvm) | any recent | nvm manages the Node versions below |

## Build Instructions

The setup is: get Node 22, set up npm auth for the private design-system package, install with `--legacy-peer-deps`, then run.

### 1. Clone the repo

```bash
git clone https://github.com/KhalisFoundation/sttm-next
cd sttm-next/
```

### 2. Use Node 22

Install nvm if you don't have it:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# then restart your terminal, or load nvm in the current shell:
export NVM_DIR="$([ -z "${XDG_CONFIG_HOME-}" ] && printf %s "${HOME}/.nvm" || printf %s "${XDG_CONFIG_HOME}/nvm")"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
```

Then install and select Node 22 (the included `.nvmrc` makes `nvm use` pick it up). npm 10+ ships with Node 22 — nothing extra to install:

```bash
nvm install 22
nvm use
node --version   # v22.x
npm --version    # 10.x or newer
```

### 3. Set up npm auth for the design system (required)

`@khalisfoundation/sikhi-ui` is a **private npm package** (published to npmjs.com under the `@khalisfoundation` scope). Installing it needs an npm token with read access to that scope. The repo's `.npmrc` already reads the token from the `NPM_TOKEN` env var, so just export yours before installing:

```bash
export NPM_TOKEN=<your npm token>
```

> Don't commit the token — the `.npmrc` only references the env var (`${NPM_TOKEN}`). You can also add it to your personal `~/.npmrc` (`//registry.npmjs.org/:_authToken=<token>`) instead of exporting it each session.

### 4. Install dependencies

Back in this project, on Node 22:

```bash
cd ../sttm-next
nvm use            # Node 22
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` is **required** — the dependency tree has peer-dependency conflicts that make a plain `npm install` (or `npm ci`) fail.

### 5. (Optional) Link a local design-system build

Only if you're **developing the design system itself**. Clone and build it (see its [README](https://github.com/KhalisFoundation/khalis-design-system)), then link it in:

```bash
npm link @khalisfoundation/sikhi-ui
```

This points `node_modules/@khalisfoundation/sikhi-ui` at your local build instead of the published package. Re-run it if a later `npm install` replaces the link. Otherwise skip this — the published package from step 4 is all you need.

### 6. Run the app

Start the Next.js dev server (hot reload) at **http://localhost:3000**:

```bash
npm run dev
```

For a production build:

```bash
npm run build   # next build
npm start       # next start — serves the built app
```

## Contributing

[Slack](https://khalis.slack.com/) channel.

Before raising a pull request, please go through [CONTRIBUTING.md](CONTRIBUTING.md). We use `dev` branch as the development branch, while `main` is the production branch. You should branch out from `dev` branch and raise a PR against `dev` branch. You can see your submitted changes on [dev.sikhitothemax.org](http://dev.sikhitothemax.org).

## Project Overview

You can watch this project and code [walkthrough](https://www.youtube.com/watch?v=XNMPiiIQZ2o).

[![Walkthrough](https://img.youtube.com/vi/XNMPiiIQZ2o/0.jpg)](https://www.youtube.com/watch?v=XNMPiiIQZ2o).

## License

[OSL-3.0](/LICENSE)

All images and assets not covered under other licenses are covered under full Copyright © 2019 Khalis Foundation.

Site made reliable with help of [<img src=".github/README_IMAGES/browserstack.svg" alt="BrowserStack" height="15px" />](https://www.browserstack.com/open-source)
