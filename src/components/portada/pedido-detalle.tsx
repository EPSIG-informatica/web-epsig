"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import Icon from "@/components/icons";
import { useT } from "@/components/lang-provider";
import type { Detail, Order, Product } from "./pedido-vivo";
import { SLOTS } from "./pedido-vivo";
import BotonDemo from "./boton-demo";
import s from "./pedido-detalle.module.css";

type Props = {
  view: Detail;
  onView: (view: Detail) => void;
  onClose: () => void;
  onOrder: () => void;
  products: Product[];
  vat: number;
  orders: Order[];
  stock: number[];
  minimum: number[];
  restocking: boolean[];
  onMinimum: (product: number, value: number) => void;
  sold: number[];
  base: number;
  eur: (value: number, decimals?: number) => string;
};

/** Una ficha abierta por dentro. Sigue viva: los pedidos en marcha se ven avanzar aquí también. */
export default function Detalle(props: Props) {
  const { view, onView, onClose, onOrder } = props;
  const t = useT();
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const views: { id: Detail; icon: string; label: string }[] = [
    { id: "sales", icon: "sales", label: t("Ventas", "Vendes", "Sales") },
    { id: "stock", icon: "inventory", label: t("Almacén", "Magatzem", "Stock") },
    { id: "invoice", icon: "accounting", label: t("Factura", "Factura", "Invoice") },
    { id: "income", icon: "chart", label: t("Ingresos", "Ingressos", "Income") },
  ];

  return (
    <div className={s.detail} data-view={view} role="group" aria-label={views.find((item) => item.id === view)?.label}>
      <div className={s.bar}>
        <div className={s.views}>
          {views.map((item) => (
            <button key={item.id} type="button" aria-pressed={item.id === view} className={s.view} onClick={() => onView(item.id)}>
              <Icon name={item.icon} className={s.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <button ref={closeRef} type="button" className={s.close} onClick={onClose}>
          {t("Cerrar", "Tancar", "Close")}
        </button>
      </div>
      <div key={view} className={s.body}>
        {view === "sales" && <Sales {...props} />}
        {view === "stock" && <Stock {...props} />}
        {view === "invoice" && <Invoice {...props} />}
        {view === "income" && <Income {...props} />}
      </div>
      <div className={s.order}>
        <BotonDemo onClick={onOrder}>{t("Haz un pedido", "Fes una comanda", "Place an order")}</BotonDemo>
      </div>
    </div>
  );
}

function Empty() {
  const t = useT();
  return <p className={s.empty}>{t("Haz un pedido y verás cómo se rellena.", "Fes una comanda i voràs com s'ompli.", "Place an order and watch it fill in.")}</p>;
}

function Sales({ orders, products, eur }: Props) {
  const t = useT();
  const stages = [
    t("Confirmado", "Confirmada", "Confirmed"),
    t("Preparado", "Preparada", "Ready"),
    t("Facturado", "Facturada", "Invoiced"),
    t("Cobrado", "Cobrada", "Paid"),
  ];
  if (!orders.length) return <Empty />;
  return (
    <ul className={s.orders}>
      {orders.slice(0, 7).map((order) => (
        <li key={order.id}>
          <span className={s.who}>
            <b>{order.customer}</b>
            <span>{t(products[order.product].name)}</span>
          </span>
          <span className={s.track} aria-hidden>
            {stages.map((stage, i) => (
              <i key={stage} data-on={i < order.stage || undefined} />
            ))}
          </span>
          <span className={s.stage} data-paid={order.stage === 4 || undefined}>
            {stages[order.stage - 1]}
          </span>
          <span className={s.num}>{eur(order.price)}</span>
        </li>
      ))}
    </ul>
  );
}

function Stock({ products, stock, minimum, restocking, onMinimum }: Props) {
  const t = useT();
  return (
    <>
      <p className={s.lead}>
        {t(
          "Cambia el mínimo: al llegar a esa cantidad, se pide al proveedor sin que nadie lo recuerde.",
          "Canvia el mínim: en arribar a eixa quantitat, es demana al proveïdor sense que ningú ho recorde.",
          "Change the minimum: once stock reaches it, the supplier order goes out without anyone having to remember.",
        )}
      </p>
      <ul className={s.stock}>
        {products.map((product, i) => (
          <li key={product.name.es} data-low={restocking[i] || undefined}>
            <span className={s.stockName}>
              <b>{t(product.name)}</b>
              <span>
                {restocking[i]
                  ? t("Reposición en camino", "Reposició en camí", "Restock on its way")
                  : t(`${stock[i]} de ${SLOTS}`, `${stock[i]} de ${SLOTS}`, `${stock[i]} of ${SLOTS}`)}
              </span>
            </span>
            <span className={s.crates} aria-hidden>
              {Array.from({ length: SLOTS }, (_, n) => (
                <i key={n} data-full={n < stock[i] || undefined} data-min={n === minimum[i] - 1 || undefined} />
              ))}
            </span>
            <span className={s.stepper} role="group" aria-label={`${t("Mínimo", "Mínim", "Minimum")}: ${t(product.name)}`}>
              <button type="button" aria-label={t("Bajar el mínimo", "Baixar el mínim", "Lower the minimum")} disabled={minimum[i] <= 1} onClick={() => onMinimum(i, minimum[i] - 1)}>
                <svg viewBox="0 0 16 16" aria-hidden><path d="M3 8h10" /></svg>
              </button>
              <output>{minimum[i]}</output>
              <button type="button" aria-label={t("Subir el mínimo", "Pujar el mínim", "Raise the minimum")} disabled={minimum[i] >= SLOTS - 1} onClick={() => onMinimum(i, minimum[i] + 1)}>
                <svg viewBox="0 0 16 16" aria-hidden><path d="M3 8h10M8 3v10" /></svg>
              </button>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Invoice({ orders, products, vat, eur }: Props) {
  const t = useT();
  const invoice = orders.find((order) => order.stage >= 3);
  if (!invoice) return <Empty />;
  const net = invoice.price / (1 + vat / 100);
  return (
    <div key={invoice.id} className={s.paper}>
      <div className={s.paperHead}>
        <b>
          {t("Factura", "Factura", "Invoice")} F-{String(230 + invoice.id).padStart(4, "0")}
        </b>
        <span>{invoice.customer}</span>
      </div>
      <dl>
        <div>
          <dt>1 × {t(products[invoice.product].name)}</dt>
          <dd>{eur(net, 2)}</dd>
        </div>
        <div>
          <dt>
            {t("IVA", "IVA", "VAT")} {vat} %
          </dt>
          <dd>{eur(invoice.price - net, 2)}</dd>
        </div>
        <div className={s.sum}>
          <dt>{t("Total", "Total", "Total")}</dt>
          <dd>{eur(invoice.price, 2)}</dd>
        </div>
      </dl>
      <p>{t("Creada a partir del pedido, sin teclear nada.", "Creada a partir de la comanda, sense teclejar res.", "Created from the order, with nothing typed in.")}</p>
      <span className={s.paid} data-on={invoice.stage === 4 || undefined}>
        {t("Cobrada", "Cobrada", "Paid")}
      </span>
    </div>
  );
}

function Income({ products, sold, base, eur }: Props) {
  const t = useT();
  const amounts = products.map((product, i) => product.price * sold[i]);
  const today = amounts.reduce((a, b) => a + b, 0);
  const max = Math.max(...amounts, 1);
  return (
    <>
      <p className={s.total}>{eur(base + today)}</p>
      <p className={s.lead}>
        {t(
          `${eur(base)} al abrir y ${eur(today)} de los pedidos que acabas de hacer`,
          `${eur(base)} en obrir i ${eur(today)} de les comandes que acabes de fer`,
          `${eur(base)} at opening and ${eur(today)} from the orders you have just placed`,
        )}
      </p>
      <ul className={s.split}>
        {products.map((product, i) => (
          <li key={product.name.es}>
            <span>{t(product.name)}</span>
            <span className={s.meter} aria-hidden>
              <i style={{ transform: `scaleX(${amounts[i] / max})` }} />
            </span>
            <span className={s.num}>{eur(amounts[i])}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
