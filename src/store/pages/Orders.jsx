import { useLang } from "../i18n.jsx";
import { useStore } from "../StoreProvider.jsx";
import OrderCard from "../OrderCard.jsx";
import { PageHead, EmptyState } from "../ui.jsx";

export default function Orders() {
  const { t } = useLang();
  const { orders } = useStore();
  return (
    <>
      <PageHead sub={t("orders_sub")} title={t("orders_title")} />
      <div className="container section-tight narrow">
        {orders.length === 0
          ? <EmptyState icon="package" title={t("orders_empty")} text={t("orders_empty_text")} to="/products" btn={t("btn_start")} />
          : orders.map((o) => <OrderCard key={o.id} order={o} />)}
      </div>
    </>
  );
}
