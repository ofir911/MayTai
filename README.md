# TayLive 🏆

אפליקציית אוהדים למונדיאל 2026: תוצאות לייב, משחק ניחושים עם חברים, וקבוצות עם הזמנה בקישור וב-QR.

## פיצ'רים

- **תוצאות לייב** – רשימת משחקים לפי שלב (שמינית/רבע/חצי/גמר), עדכון אוטומטי כל 20 שניות, וכפתור "צפו בלייב" לכל משחק חי.
- **משחק ניחושים** – ניחוש תוצאה מדויקת לפני תחילת המשחק. 3 נקודות על ניחוש מדויק, נקודה על כיוון נכון (ניצחון/תיקו), ננעל ברגע שהמשחק מתחיל.
- **קבוצות + לוח תוצאות** – הקמת קבוצה, הזמנת חברים בקישור/QR, ולוח תוצאות פר-קבוצה וגלובלי.
- **כניסה בכינוי בלבד** – בלי הרשמה, שמור במכשיר (עוגייה).

## הרצה מקומית

```bash
npm install
npx prisma migrate dev   # פעם ראשונה בלבד
npm run dev
```

פתחו את http://localhost:3000

## הגדרות סביבה (`.env`, ראו `.env.example`)

| משתנה | ברירת מחדל | תיאור |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | SQLite לפיתוח. אפשר להחליף ל-Postgres/MySQL בפרודקשן. |
| `SCORES_PROVIDER` | `mock` | `mock` = נתוני הדגמה שנוצרים אוטומטית (בלי מפתח API). `api-football` = חיבור לנתונים אמיתיים. |
| `API_FOOTBALL_KEY` | — | נדרש רק כש-`SCORES_PROVIDER=api-football`. השיגו מפתח ב-https://www.api-football.com/ |
| `STREAM_BASE_URL` | `https://en12.sportplus.live` | היעד של כפתור "צפו בלייב". |
| `STREAM_MATCH_PATH_TEMPLATE` | ריק | תבנית נתיב פר-משחק (תומך ב-`{home}`, `{away}`, `{slug}`), למשל `/match/{slug}`. ברירת המחדל מפנה לדף הבית כי מבנה ה-URL של האתר לא היה ניתן לאימות מסביבת הפיתוח (חסום ע"י מדיניות רשת). |

## החלפת מקור הנתונים לנתונים אמיתיים

1. הירשמו לשירות כמו [API-Football](https://www.api-football.com/).
2. הגדירו ב-`.env`: `SCORES_PROVIDER=api-football` ו-`API_FOOTBALL_KEY=<המפתח שלכם>`.
3. אין צורך בשינויי קוד — האדפטר ב-`src/lib/scores/providers/api-football.ts` יתחבר אוטומטית. אפשר להוסיף ספקים נוספים ע"י מימוש הממשק `ScoresProvider` (`src/lib/scores/types.ts`).

## ארכיטקטורה בקצרה

- Next.js App Router + TypeScript + Tailwind CSS.
- Prisma + SQLite (מתחלף בקלות למסד אחר).
- `src/lib/scores` – שכבת נתוני משחקים עם ספק ניתן להחלפה (mock / api-football).
- `src/lib/predictions/score.ts` – חוקי הניקוד למשחק הניחושים.
- `src/lib/identity.ts` – זיהוי משתמש לפי כינוי + עוגיית מכשיר, בלי הרשמה.
