# Find vej · Køge Handelsskole

Interaktivt kort til [khs.dk](https://khs.dk). Siden er Statamic med Tailwind. Kortet er en selvstændig side, der sættes ind med en iframe.

Kortet er luftfotoet. Hold over et mærke på computeren, og boksen bliver stående, når du klikker. På telefonen fylder fotoet skærmen, og mærkerne er væk, indtil du trykker på en bygning eller søger.

Et lokale kan åbnes direkte med `?lokale=302`.

## Kør lokalt

```bash
npm install
npm run dev
```

Åbn den adresse Vite skriver ud. Byg til statiske filer med `npm run build`. Læg `dist/` på et domæne, og sæt det ind på siden:

```html
<iframe
  src="https://example.dk/find-vej/"
  title="Find vej på Køge Handelsskole"
  style="width:100%;height:720px;border:0"
></iframe>
```

## Data

Lokalerne er læst ud af `Plantegning KHS 2025 marts` (den fil, der ligger på khs.dk under parkering). Kør `python3 scripts/extract_plan.py`, hvis PDF’en skal læses igen. Scriptet forventer filen i `/tmp/khs/plantegning.pdf`.
