const DIGIT = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

export function chineseNumber(number) {
  const value = Number(number);
  if (!Number.isInteger(value) || value < 1 || value > 99) {
    throw new Error(`題號超出範圍 ${number}`);
  }
  if (value <= 10) return value === 10 ? "十" : DIGIT[value];
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  const head = tens === 1 ? "十" : `${DIGIT[tens]}十`;
  return ones ? `${head}${DIGIT[ones]}` : head;
}

export function formatCitation(year, number) {
  return `(${year}年，第${chineseNumber(number)}題)`;
}

export const CAP_TAKEDOWN_URL = "https://github.com/morrislin1114/school-math/issues/new";

export const CAP_THIRD_PARTY_NOTE = "試題中引用之第三方文章、詩詞、圖表、漫畫、插畫及攝影照片，其著作權均仍歸原著作財產權人所有；本站僅依完整歷屆試題脈絡供非營利個人學習練習參考。";

export const CAP_TAKEDOWN_NOTE = `若著作權人主張權利，請至 GitHub Issue（${CAP_TAKEDOWN_URL}）通知，接獲權利人通知後將立即移除相關引文或附圖。`;

export const CAP_RIGHTS_SCOPE_NOTE = "本站程式碼與原創詳解，與歷屆試題及第三方引文／附圖，權利範圍不同。歷屆試題及第三方引文／附圖並未因本站公開而開放任意轉載；日後若加上開源 LICENSE，也不涵蓋試題摘錄或附圖。";

export const CAP_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考數學科歷屆試題，僅供個人學習練習使用。";

export const CAP_NATURE_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考自然科歷屆試題，僅供個人學習練習使用。";

export const CAP_SOCIAL_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考社會科歷屆試題，僅供個人學習練習使用。";

export const CAP_ENGLISH_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考英語科閱讀試題，僅供個人學習練習使用。";

export const CAP_CHINESE_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考國文科試題，僅供個人學習練習使用。";
