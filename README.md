![SikhiToTheMax's logo](/public/assets/images/sttm_logo.png)

# SikhiToTheMax Website

Originally developed by SHARE Charity UK, SikhiToTheMax has become a defacto standard for Keertans and gurdwaras around the world to display Gurbani on screens for Sangat to join into the depth of Gurbani and translations.

SikhiToTheMax is now developed by Khalis Foundation as Seva to the Panth and Khalis Foundation is working hard to ensure it lives up to its name.
Khalis Foundation Sevadaars are currently working hard to build newer version of SikhiToTheMax website using modern web technologies.

Website: http://www.SikhiToTheMax.org

Developer: Khalis Foundation and Sevadars (see committers for more details)

Acknowledgements: Bhai Tarsem Singh UK, SHARE UK, Khalis Foundation, Khalsa Foundation UK, Dr. Sant Singh Khalsa, Dr. Kulbir Singh Thind

Powered by [<img height="30" src="http://www.banidb.com/wp-content/uploads/2018/03/full-banidb-logo.png">](http://banidb.com)

## Build Instructions

This app runs on **Node 22** and uses the Khalis design system (`@sikhi-ui/core`), which is developed in a **separate repo** and **linked in locally**. So the setup is: get Node 22, build & link the design system, install with `--legacy-peer-deps`, then run.

Prerequisites: [`git`](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) and [`nvm`](https://github.com/nvm-sh/nvm) (to manage Node versions).

### 1. Clone the repo

```bash
git clone https://github.com/KhalisFoundation/sttm-web/
cd sttm-web/
```

### 2. Use Node 22

Install nvm if you don't have it:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# then restart your terminal, or load nvm in the current shell:
export NVM_DIR="$([ -z "${XDG_CONFIG_HOME-}" ] && printf %s "${HOME}/.nvm" || printf %s "${XDG_CONFIG_HOME}/nvm")"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
```

Then install and select Node 22 (an `.nvmrc` is included, so `nvm use` picks it up):

```bash
nvm install 22
nvm use
```

### 3. Set up the `@sikhi-ui/core` design system (required)

`@sikhi-ui/core` is consumed from a **local build** of the design system. Clone and build it **as a sibling folder** of `sttm-web` (named `sikhi-ui-library`), then register it for linking:

```bash
cd ..   # the folder that contains sttm-web
git clone https://github.com/KhalisFoundation/khalis-design-system.git sikhi-ui-library
cd sikhi-ui-library
nvm use            # Node 20 — the design system's own .nvmrc
yarn install
yarn build         # builds packages/core into dist/
cd packages/core && npm link && cd -   # registers @sikhi-ui/core globally
```

> The design system is a **Yarn** monorepo — see its README for details. Rebuild it (`yarn build`, or `yarn dev` to watch) whenever you change design-system code.

### 4. Install dependencies

Back in `sttm-web`, on Node 22:

```bash
cd ../sttm-web
nvm use            # Node 22
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` is **required** — the dependency tree has peer-dependency conflicts that make a plain `npm install` (or `npm ci`) fail.

### 5. Link the local design system

```bash
npm link @sikhi-ui/core
```

This points `node_modules/@sikhi-ui/core` at your local `sikhi-ui-library` build instead of the published package. Re-run it if a later `npm install` replaces the link.

### 6. Run the app

First run (or after any change) — build everything and start the server:

```bash
npm run dev
```

To serve a previously built copy without rebuilding:

```bash
npm start
```

This runs a set of build watchers plus a `nodejs` server to serve the app locally.

## Contributing

[Slack](https://khalis.slack.com/) channel.

Before raising a pull request, please go through [CONTRIBUTING.md](CONTRIBUTING.md). We use `dev` branch as the development branch, while `master` is the production branch. You should branch out from `dev` branch and raise a PR against `dev` branch. You can see your submitted changes on [dev.sikhitothemax.org](http://dev.sikhitothemax.org).

## Project Overview

You can watch this project and code [walkthrough](https://www.youtube.com/watch?v=XNMPiiIQZ2o).

[![Walkthrough](https://img.youtube.com/vi/XNMPiiIQZ2o/0.jpg)](https://www.youtube.com/watch?v=XNMPiiIQZ2o).

## License

[GSL](/LICENSE)

All images and assets not covered under other licenses are covered under full Copyright © 2019 Khalis Foundation.

Site made reliable with help of [<img src=".github/README_IMAGES/browserstack.svg" alt="BrowserStack" height="15px" />](https://www.browserstack.com/open-source)
