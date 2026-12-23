# Available units and enquiries, without code

The website shows a unit as **available** only when the leasing team has written it in a table. With an empty table it says that
the team confirms what is available. It never guesses.

There are two ways to keep the table. Use the first one if you can.

## 1. The office sheet (recommended): Google Sheets, about five minutes, once

One Google Sheet holds the units **and** collects every enquiry from the website, with an e-mail for each one.

1. Open [sheets.new](https://sheets.new) with the company's Google account and name the sheet, for example *Jawhara leasing*.
2. **Extensions → Apps Script**. Delete what is there, paste all of [`backend/google-apps-script/Code.gs`](../backend/google-apps-script/Code.gs),
   and write the leasing team's address between the quotes of `NOTIFY`. Save.
3. Choose `setup` beside **Run**, press **Run**, and allow it. The sheet now has the tabs *Availability* and *Enquiries*.
4. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy, and copy the address that ends in `/exec`.
5. On GitHub: **Settings → Secrets and variables → Actions → Variables**, add the same address twice, as `VITE_INVENTORY_URL` and
   `VITE_ENQUIRY_ENDPOINT`. Then **Actions → Deploy to GitHub Pages → Run workflow**. (Or paste it as `office` in `src/data/site.ts`.)

From then on nobody touches the website: change a row, and the next visitor sees it. The address can be public, because it only ever gives
out rows of *Availability* marked `available`. The *Enquiries* tab stays private to the people the sheet is shared with.

## 2. The file

`public/data/availability.csv` opens in Excel and can also be edited on github.com (the pencil button). Saving it publishes the site again in about two minutes.

## The columns

| Column | What to write | Needed |
| --- | --- | --- |
| `tower` | The tower's name in English or Arabic | yes |
| `unit` | Your own number for the unit, for example `12-C` | yes |
| `type` | office, full floor, headquarters, retail, showroom, restaurant (or the Arabic word) | yes |
| `floor` | `12`, `Ground` | |
| `area_sqm` | Number only. Left empty, the site says that the team confirms the area | |
| `rent_kwd` | Per month, number only. Left empty, the site says "on request" | |
| `status` | `available` shows it. `let`, `hidden` or anything else does not | yes |
| `available_from` | A date, if it is not free today | |
| `plan` | A link (`https://…`) to the floor plan of the unit | |
| `note_en`, `note_ar` | One short line in each language | |

A row with an unknown tower or kind of space, or without a unit number, is left out.
