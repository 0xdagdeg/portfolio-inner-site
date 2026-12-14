# Portfolio Inner Site (Web OS)

The inner "OS-style" portfolio of [Yassine Chihi](https://github.com/0xdagdeg) — a Windows-like desktop built with React + TypeScript (Create React App). It runs standalone and is also embedded inside the 3D portfolio at [0xdagdeg.github.io](https://0xdagdeg.github.io/).

**Live:** https://0xdagdeg.github.io/portfolio-inner-site/

## What's inside

- Desktop UI with draggable windows (About, Experience, Projects, Contact, Resume)
- Built-in apps: Showcase explorer, Doom (js-dos), Arcade Machine
- Contact form via [Web3Forms](https://web3forms.com) (falls back to `mailto:` when no key is set)

## Development

```bash
npm install
npm start        # http://localhost:3000
npm run build    # production build -> build/
```

### Environment

Copy `.env.example` to `.env` and set your Web3Forms key (optional):

```env
REACT_APP_WEB3FORMS_KEY=your-access-key
```

## Deploy

Pushed to `main` → GitHub Actions builds and deploys `build/` to GitHub Pages (see `.github/workflows/deploy.yml`).  
Set the `REACT_APP_WEB3FORMS_KEY` repository secret in GitHub for the production build.

## License

[MIT](./LICENSE)
