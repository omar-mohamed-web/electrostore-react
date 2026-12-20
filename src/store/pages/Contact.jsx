import { useLang } from "../i18n.jsx";
import { PageHead } from "../ui.jsx";
import Icon from "../Icons.jsx";

export default function Contact() {
  const { t } = useLang();
  const cards = [
    ["mail", t("email"), "support@electrostore.com"],
    ["call", t("phone"), "01000000000"],
    ["pin", t("location"), t("egypt")],
    ["clock", t("hours_title"), t("hours_text")],
  ];
  return (
    <>
      <PageHead sub={t("contact_sub")} title={t("contact_title")} text={t("contact_text")} />
      <div className="container section-tight">
        <div className="contact-grid">
          {cards.map(([icon, label, value]) => (
            <div className="contact-card" key={label}>
              <span className="feature-icon"><Icon name={icon} size={24} /></span>
              <h3>{label}</h3>
              <p dir="ltr">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
