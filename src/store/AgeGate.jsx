import { useState } from "react";
import { Modal } from "./ui.jsx";
import { RE } from "../shared/validation.js";
import { useLang } from "./i18n.jsx";

// 18+ check kept from the original project. Remembered for the browser session.
export default function AgeGate({ onPass }) {
  const { t } = useLang();
  const [age, setAge] = useState("");
  const [error, setError] = useState("");
  const [denied, setDenied] = useState(false);

  if (denied) return <h1 style={{ padding: 40, fontFamily: "Arial" }}>{t("age_minor")}</h1>;

  function submit(e) {
    e.preventDefault();
    const value = age.trim();
    if (!RE.age.test(value)) return setError(t("e_age"));
    if (Number(value) < 18) return setDenied(true);
    try {
      sessionStorage.setItem("electroAgeOk", "1");
    } catch (err) {
      /* private mode: ask again next visit */
    }
    onPass();
  }

  return (
    <Modal locked onClose={() => {}}>
      <form onSubmit={submit} noValidate>
        <h2>{t("age_title")}</h2>
        <p>{t("age_text")}</p>
        <div className="field">
          <input type="text" inputMode="numeric" autoFocus value={age} placeholder={t("age_ph")} onChange={(e) => { setAge(e.target.value); setError(""); }} />
          <small className="error">{error}</small>
        </div>
        <button type="submit" className="btn btn-primary btn-block">
          {t("age_btn")}
        </button>
      </form>
    </Modal>
  );
}
