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

export const CAP_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考數學科歷屆試題，僅供個人學習練習使用。";

export const CAP_NATURE_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考自然科歷屆試題，僅供個人學習練習使用。";

export const CAP_SOCIAL_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考社會科歷屆試題，僅供個人學習練習使用。";

export const CAP_ENGLISH_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考英語科閱讀試題，僅供個人學習練習使用。";

export const CAP_CHINESE_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考國文科試題，僅供個人學習練習使用。";
