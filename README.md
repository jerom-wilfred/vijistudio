# VIJI STUDIO

A mobile-first, photo-led Next.js website for VIJI STUDIO in Madukkarai, Coimbatore.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build

```powershell
npm run build
npm run start
```

The project uses the Next.js App Router and is compatible with Vercel deployment.

## Change the monthly gallery

1. Put new photographs in `public/images/`.
2. Add or edit entries in `public/gallery.json`.
3. Keep each entry in this shape:

```json
{
  "src": "/images/my-photo.webp",
  "alt": "Describe the photograph",
  "category": "Portraits",
  "title": "Portrait",
  "size": "portrait"
}
```

- `category` values should match one of: `Portraits`, `Couples`, `Family`, `Outdoor`, `Passport & ID`, or `Products`.
- `size` can be `portrait`, `landscape`, or `square`.
- Use WebP or AVIF when possible. Recommended sizes are approximately 1600px wide for hero images and 1200px wide for gallery images.
- Optimise photographs before adding them: export moderate-quality WebP/AVIF files and keep large source files out of the public folder.

The gallery loads `/gallery.json` in the browser, so no component or CSS edit is required to replace monthly photographs.

## Change written content

Written studio content is stored in `src/data/content.json`. It includes:

- About text and values
- Services
- Product names and descriptions
- Package names, categories, inclusions and prices
- Booking steps
- Address and phone numbers

The WhatsApp booking form is in `src/app/page.tsx`. It sends the name, phone, interest, preferred date and message to the studio WhatsApp number.

## Content not provided by the source

The source does not publish real package prices. It explicitly shows `Ask for today's price`.

The source also says the studio email is coming soon. It does not provide an address, so only the published Google Maps address is included. The source portfolio and product pages are marked as placeholders, and should be replaced with the studio's original photography before launch.
