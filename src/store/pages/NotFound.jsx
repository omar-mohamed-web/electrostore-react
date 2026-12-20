import { useLang } from "../i18n.jsx";
import { EmptyState } from "../ui.jsx";

export default function NotFound() {
  const { t } = useLang();
  return <div className="container section"><EmptyState icon="search" title={t("nf_title")} text={t("nf_text")} to="/" btn={t("nf_btn")} /></div>;
}
