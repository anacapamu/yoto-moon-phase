## How-To

### One-Time Installation

1. Install dependencies with `npm install`

### Local Development

1. `npm run start`
2. Visit http://localhost:8787/moon

### Tests

1. `npm test`

### Deploy to CloudFlare

1. `npx wrangler login`
2. `npm run deploy`

### Deploy to Yoto

1. Log in. This prints an `ACCESS_TOKEN`.

```
export YOTO_CLIENT_ID="<client-id>"
npm run yoto:login
```

2. Upload the MYO cover. This prints a `mediaUrl`.

```
export YOTO_ACCESS_TOKEN="<ACCESS_TOKEN-from-step-1>"
export COVER_IMAGE_URL="" # or export COVER_IMAGE_PATH=""
npm run yoto:cover
```

3. Create the card

```
export WORKER_BASE="https://<worker-domain>.workers.dev"
export MEDIA_URL="<mediaUrl-from-step-2>"
npm run yoto:create
```

To overwrite an existing card instead of creating a new one, also set its ID before running step 3:

```
export YOTO_CARD_ID="<card-id>"
```

### Code Layout

- `src/index.js`: routes
- `src/moon.js`: moon phase calculation
- `src/phases.js`: the 8 phases and their audio and icons
- `src/assets.js`: where the audio and icons are hosted
- `src/timezone.js`: local date and time shown in `/debug`
- `scripts/`: Yoto login, cover upload and card creation
