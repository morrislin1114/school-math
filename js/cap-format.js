const DIGIT = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

export function chineseNumber(number) {
  const value = Number(number);
  if (!Number.isInteger(value) || value < 1 || value > 54) {
    throw new Error(`題號超出範圍 ${number}`);
  }
  if (value <= 10) return value === 10 ? "十" : DIGIT[value];
  if (value < 20) return `十${DIGIT[value - 10]}`;
  const tens = Math.floor(value / 10);
  const ones = value % 10;
  return `${DIGIT[tens]}十${ones ? DIGIT[ones] : ""}`;
}

export function formatCitation(year, number) {
  return `(${year}年，第${chineseNumber(number)}題)`;
}

export const CAP_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考數學科歷屆試題，僅供個人學習練習使用。";

export const NATURE_CAP_SOURCE_NOTE = "題目與參考答案來源：教育部國民及學前教育署／臺師大心測中心 106–115 年國中教育會考自然科歷屆試題，僅供個人學習練習使用。";
