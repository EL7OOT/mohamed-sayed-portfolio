# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Full source export

This archive includes the complete application source and configuration, all portfolio media (including the CV, project screenshots, and logos), the favicon/share image, and locally bundled Space Grotesk / IBM Plex Mono fonts. Asset pointers in `src/assets/` now resolve to the matching files under `public/source-assets/`, so the portfolio no longer needs the original hosted-media URLs.

### Run locally

1. Install Bun (or use a compatible Node.js package manager).
2. Install dependencies once with `bun install` (this step needs package-registry access).
3. Start the app with `bun run dev`.
4. Create a production build with `bun run build`.

After dependencies are installed, the portfolio's images, CV, branding, and fonts are included locally. Third-party links only need a connection when opened.
