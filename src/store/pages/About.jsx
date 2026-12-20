import { Link } from "react-router-dom";
import { useLang } from "../i18n.jsx";
import { PageHead } from "../ui.jsx";
import Icon from "../Icons.jsx";

export default function About() {
  const { t } = useLang();
  return (
    <>
      <PageHead sub={t("about_sub")} title={t("about_title")} />
      <div className="container section-tight">
        <div className="about-intro"><p>{t("about_text")}</p></div>
        <div className="feature-grid three">
          {[["shield", "about_v1"], ["card", "about_v2"], ["headset", "about_v3"]].map(([icon, k]) => (
            <div className="feature" key={k}>
              <span className="feature-icon"><Icon name={icon} size={24} /></span>
              <h3>{t(k + "_t")}</h3>
              <p>{t(k + "_d")}</p>
            </div>
          ))}
        </div>
        <div className="about-stats">
          {["a", "b", "c"].map((k) => <div key={k}><strong>{t("hs_" + k + "_v")}</strong><span>{t("hs_" + k + "_l")}</span></div>)}
        </div>
        <div className="center-row"><Link to="/products" className="btn btn-primary btn-lg">{t("hero_btn")}</Link></div>
      </div>
    </>
  );
}
