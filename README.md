# Moon Phases

Hear tonight's moon phase with a matching pixel icon and learn why the moon shines. No AI voices.

▶️ [Listen and add to your library](https://share.yoto.co/s/3JqaBKXomFq3CxeYtXfMB7)

## User Information

This is essentially a dynamic playlist: the Moon Tonight track changes with the moon by itself.

1. Open the [share link](https://share.yoto.co/s/3JqaBKXomFq3CxeYtXfMB7) and tap **Add to Library** in the Yoto app.
2. Link it to a MYO card, then tap or insert a blank MYO card.

## Data Storage

No data is collected. The user's timezone is read only to determine the local calendar day.

## How Phases Are Named

New Moon, First Quarter, Full Moon and Last Quarter each happen at an exact moment, so there is more than one way to decide which days get those names:

- **Equal parts:** split the lunar cycle into 8 equal phases of about 3.7 days each.
- **Calendar day:** use the four main names only on the day the exact moment happens. Every other day is a crescent or gibbous.

We use the **calendar day** rule. On December 31, 2026, the day after the Last Quarter, equal parts still said Last Quarter while Google said Waning Crescent. Google matched NASA, so we went that way. It also means families get the same answer here as when they look it up.

The day runs from midnight to midnight in the listener's timezone, so two places can have a main phase on different dates.

The phase is calculated in `src/moon.js` from the angle between the Sun and Moon, with no dependencies or outside services.

## Code Layout

- `src/index.js`: routes
- `src/moon.js`: moon phase calculation
- `src/phases.js`: the 8 phases and their audio and icons
- `src/assets.js`: where the audio and icons are hosted
- `src/timezone.js`: the listener's timezone and local calendar day
- `scripts/`: Yoto login, cover upload and card creation
- `test/`: tests for the calculation and routes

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
