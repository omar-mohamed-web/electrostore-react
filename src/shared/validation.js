// Client-side validation with regular expressions. Rules return a message KEY ("" = valid);
// the components translate the key. The same rules are enforced again in PHP.
export const RE = {
  name: /^[\p{L} .'-]{2,60}$/u,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^(\+20|0)?1[0125][0-9]{8}$/,
  password: /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/,
  age: /^\d{1,3}$/,
  cardNumber: /^\d{13,19}$/,
  expiry: /^(0[1-9]|1[0-2])\/(\d{2})$/,
  cvv: /^\d{3,4}$/,
};

export function luhn(num) {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]);
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export const RULES = {
  full_name: (v) => (RE.name.test(v.trim()) ? "" : "e_name"),
  ship_name: (v) => (RE.name.test(v.trim()) ? "" : "e_name"),
  card_name: (v) => (RE.name.test(v.trim()) ? "" : "e_name"),
  email: (v) => (RE.email.test(v.trim()) ? "" : "e_email"),
  phone: (v) => (RE.phone.test(v.replace(/[\s-]/g, "")) ? "" : "e_phone"),
  ship_phone: (v) => (RE.phone.test(v.replace(/[\s-]/g, "")) ? "" : "e_phone"),
  password: (v) => (RE.password.test(v) ? "" : "e_password"),
  login_password: (v) => (v ? "" : "e_required"),
  ship_address: (v) => (v.trim().length >= 10 ? "" : "e_address"),
  card_number: (v) => {
    const n = v.replace(/\s+/g, "");
    return RE.cardNumber.test(n) && luhn(n) ? "" : "e_card";
  },
  card_expiry: (v) => {
    const m = RE.expiry.exec(v.trim());
    if (!m) return "e_expiry";
    const now = new Date();
    const ym = (2000 + Number(m[2])) * 100 + Number(m[1]);
    return ym >= now.getFullYear() * 100 + now.getMonth() + 1 ? "" : "e_expiry";
  },
  card_cvv: (v) => (RE.cvv.test(v) ? "" : "e_cvv"),
};

// values: {fieldName: string}; names: which fields to check. Returns {fieldName: messageKey} (only the failures).
export function validate(values, names) {
  const errors = {};
  names.forEach((n) => {
    const msg = RULES[n](values[n] ?? "");
    if (msg) errors[n] = msg;
  });
  return errors;
}
