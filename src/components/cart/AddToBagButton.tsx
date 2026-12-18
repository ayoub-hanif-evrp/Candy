"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/cart/CartProvider";
import type { CartItemKind } from "@/lib/cart/types";
import { Link } from "@/i18n/navigation";
import { buttonClassName } from "@/components/ui/Button";

export function AddToBagButton({
  itemId,
  kind,
  disabled,
}: {
  itemId: string;
  kind: CartItemKind;
  disabled?: boolean;
}) {
  const t = useTranslations("cart");
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  if (disabled) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        variant="primary"
        onClick={() => {
          addItem(itemId, kind, 1);
          setAdded(true);
        }}
      >
        {t("add")}
      </Button>
      {added ? (
        <Link
          href="/panier"
          className={buttonClassName("secondary", "no-underline")}
        >
          {t("viewBag")}
        </Link>
      ) : null}
    </div>
  );
}
