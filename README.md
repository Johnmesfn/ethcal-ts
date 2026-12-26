# ethcal-ts

Zero-dependency TypeScript library for Ethiopian ↔ Gregorian calendar conversion, formatting, and holidays.

## Usage

```ts
import { fasika, formatDate, fromGregorian, holidays, toGregorian } from "ethcal-ts";

const d = fromGregorian(2024, 9, 11);
console.log(formatDate(d, "en")); // Meskerem 1, 2017
console.log(formatDate(d, "am")); // መስከረም 1, 2017
console.log(toGregorian(d));      // { year: 2024, month: 9, day: 11 }
console.log(fasika(2017));        // { year: 2017, month: 8, day: 12 }
console.log(holidays(2018));      // fixed, Orthodox, and Islamic holidays
```

Islamic holidays (Mawlid, Eid al-Fitr, Eid al-Adha) are marked `estimated: true` because they use the tabular Hijri calendar and may shift ±1–2 days based on moon sighting.

## License

MIT
