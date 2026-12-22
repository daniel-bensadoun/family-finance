// הגדרות האתר. אין כאן שום סוד: מזהה הלקוח של Google ומזהה הגיליון לא נותנים גישה לנתונים.
// הגישה נאכפת על ידי Google: רק חשבון שיש לו הרשאה לגיליון יכול לקרוא אותו.
window.APP_CONFIG = {
  // OAuth Client ID מ-Google Cloud Console (פרויקט family-finance-dashboard, סוג: Web application, Internal)
  clientId: '369782198488-fcq0pah3qkuv0tl10kbjatqfd3kde0s6.apps.googleusercontent.com',
  // הגיליון "כספי המשפחה – נתונים לדאשבורד" ב-Google Drive
  sheetId: '1-plRa59ztVNmkblGzPBnSsy03MP8Xg2sQz9URvKRK7c',
  // מי רשאי להיכנס (בדיקה נוספת בדפדפן; האכיפה האמיתית היא הרשאות הגיליון)
  allowedEmails: ['daniel@bensadoun.com'],
  // לשוניות הגיליון שהדאשבורד קורא
  datasets: ['alerts','savings','invgain','invseries','fundmap','mix','tracks','loans','payments',
             'schedule','insurance','overlaps','spending','spendcat','merchants','changes','contacts','notes',
             'odstatus','odtiers','odinterest','income','payslip','spendtx','outflow','cardnow','mtracks','terms','checkok'],
  // לשוניות שאולי עדיין לא קיימות בגיליון: נטענות בנפרד, וחסרון שלהן לא עוצר את האתר
  optionalDatasets: ['policydocs'],
  // תיקיית הפוליסות הפרטית ב-Drive (נפתחת רק לחשבון שיש לו הרשאה)
  docsFolder: 'https://drive.google.com/drive/folders/1qNjNtLxPFvt7UFXdPAvaZnc-MviL1tzO'
};
