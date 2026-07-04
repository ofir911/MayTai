# TayLive 🏆

אפליקציית אוהדים למונדיאל 2026: תוצאות לייב, משחק ניחושים עם חברים, וקבוצות עם הזמנה בקישור וב-QR.

## פיצ'רים

- **תוצאות לייב** – רשימת משחקים לפי שלב (שמינית/רבע/חצי/גמר), עדכון אוטומטי כל 20 שניות, וכפתור "צפו בלייב" לכל משחק חי.
- **משחק ניחושים** – ניחוש תוצאה מדויקת לפני תחילת המשחק. 3 נקודות על ניחוש מדויק, נקודה על כיוון נכון (ניצחון/תיקו), ננעל ברגע שהמשחק מתחיל.
- **קבוצות + לוח תוצאות** – הקמת קבוצה, הזמנת חברים בקישור/QR, ולוח תוצאות פר-קבוצה וגלובלי.
- **כניסה בכינוי בלבד** – בלי הרשמה, שמור במכשיר (עוגייה).

## הרצה מקומית

האפליקציה דורשת מסד Postgres אמיתי (גם בפיתוח). הכי מהיר: מסד חינמי ב-[Neon](https://neon.tech) —
נרשמים, יוצרים פרויקט, ומעתיקים את מחרוזת ה-connection.

```bash
npm install
cp .env.example .env        # ואז מדביקים את ה-DATABASE_URL האמיתי מ-Neon
npx prisma migrate dev --name init   # פעם ראשונה בלבד - יוצר את הטבלאות
npm run dev
```

פתחו את http://localhost:3000

## פריסה ל-Vercel (כדי לקבל קישור ציבורי)

1. **מסד נתונים**: צרו DB חינמי ב-[Neon](https://neon.tech) (או Vercel Postgres / Supabase) והעתיקו את מחרוזת ה-connection (עם `?sslmode=require`).
2. **הרצת המיגרציה פעם אחת מקומית** מול המסד האמיתי, כדי ליצור את קובצי המיגרציה ולהעלות אותם ל-git:
   ```bash
   DATABASE_URL="<המחרוזת מ-Neon>" npx prisma migrate dev --name init
   git add prisma/migrations && git commit -m "Add initial Postgres migration"
   git push
   ```
3. **ייבוא הפרויקט ל-Vercel**: [vercel.com/new](https://vercel.com/new) → מחברים את ה-GitHub repo הזה (ענף `claude/taylive-world-cup-app-oquw9b`).
4. **משתני סביבה בפרויקט ב-Vercel**: מוסיפים לפחות `DATABASE_URL` (אותה מחרוזת מ-Neon). שאר המשתנים (`SCORES_PROVIDER` וכו') אופציונליים.
5. **Deploy**. Vercel מזהה אוטומטית את הסקריפט `vercel-build` (מריץ `prisma migrate deploy` ואז בונה את האתר), אז הטבלאות יתעדכנו אוטומטית בכל דיפלוי.
6. בסיום תקבלו קישור ציבורי בפורמט `https://<project-name>.vercel.app`.

## הגדרות סביבה (`.env`, ראו `.env.example`)

| משתנה | ברירת מחדל | תיאור |
|---|---|---|
| `DATABASE_URL` | — (חובה) | מחרוזת חיבור ל-Postgres, למשל מ-[Neon](https://neon.tech). נדרש גם בפיתוח וגם בפרודקשן. |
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
- Prisma + Postgres (אדפטר `@prisma/adapter-pg`, עובד מצוין עם Neon).
- `src/lib/scores` – שכבת נתוני משחקים עם ספק ניתן להחלפה (mock / api-football).
- `src/lib/predictions/score.ts` – חוקי הניקוד למשחק הניחושים.
- `src/lib/identity.ts` – זיהוי משתמש לפי כינוי + עוגיית מכשיר, בלי הרשמה.
