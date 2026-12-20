import { createContext, useContext, useEffect, useState } from "react";
import { STRINGS as BASE } from "./strings.js";
import { EXTRA } from "./strings_extra.js";

const STRINGS = { en: { ...BASE.en, ...EXTRA.en }, ar: { ...BASE.ar, ...EXTRA.ar } };

const LangContext = createContext(null);

function readLang() {
  try {
    return localStorage.getItem("electroLang") === "ar" ? "ar" : "en";
  } catch (e) {
    return "en";
  }
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(readLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem("electroLang", lang);
    } catch (e) {
      /* storage unavailable */
    }
  }, [lang]);

  // t("only_left", {n: 3}) -> translated text with {n} replaced
  const t = (key, vars) => {
    let s = (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => (s = s.replace("{" + k + "}", vars[k])));
    return s;
  };

  const toggle = () => setLang((l) => (l === "ar" ? "en" : "ar"));
  return <LangContext.Provider value={{ lang, t, toggle }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
