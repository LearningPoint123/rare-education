/**
 * Converts numbers into Indian Rupee currency words format (Lakhs, Crores)
 * Example: 118000 -> "One Lakh Eighteen Thousand Rupees Only"
 */

const ones = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const tens = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function convertBelowThousand(n: number): string {
  if (n === 0) return "";
  let str = "";
  if (n >= 100) {
    str += ones[Math.floor(n / 100)] + " Hundred ";
    n %= 100;
  }
  if (n >= 20) {
    str += tens[Math.floor(n / 10)] + " ";
    n %= 10;
  }
  if (n > 0) {
    str += ones[n] + " ";
  }
  return str.trim();
}

export function numberToIndianWords(amount: number): string {
  if (!amount || isNaN(amount) || amount === 0) {
    return "Zero Rupees Only";
  }

  const rounded = Math.round(amount * 100) / 100;
  const parts = rounded.toString().split(".");
  let rupees = parseInt(parts[0], 10);
  const paise = parts[1] ? parseInt(parts[1].padEnd(2, "0").slice(0, 2), 10) : 0;

  if (rupees === 0 && paise === 0) {
    return "Zero Rupees Only";
  }

  let words = "";

  // Crores (>= 1,00,00,000)
  if (rupees >= 10000000) {
    const crores = Math.floor(rupees / 10000000);
    words += numberToIndianWords(crores).replace(" Rupees Only", "") + " Crore ";
    rupees %= 10000000;
  }

  // Lakhs (>= 1,00,000)
  if (rupees >= 100000) {
    const lakhs = Math.floor(rupees / 100000);
    words += convertBelowThousand(lakhs) + " Lakh ";
    rupees %= 100000;
  }

  // Thousands (>= 1,000)
  if (rupees >= 1000) {
    const thousands = Math.floor(rupees / 1000);
    words += convertBelowThousand(thousands) + " Thousand ";
    rupees %= 1000;
  }

  // Remaining below thousand
  if (rupees > 0) {
    words += convertBelowThousand(rupees) + " ";
  }

  words = words.trim() + " Rupees";

  if (paise > 0) {
    words += " and " + convertBelowThousand(paise) + " Paise";
  }

  return words + " Only";
}

export const numberToIndianRupees = numberToIndianWords;
