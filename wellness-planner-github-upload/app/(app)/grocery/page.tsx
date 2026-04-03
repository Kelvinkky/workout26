import { ShoppingItemStatus } from "@prisma/client";

import {
  addShoppingItemAction,
  deleteShoppingItemAction,
  updateShoppingItemStatusAction,
} from "@/app/actions";
import { Card } from "@/components/card";
import { CopyShoppingButton } from "@/components/copy-shopping-button";
import { SectionHeader } from "@/components/section-header";
import { requireUser } from "@/lib/auth/session";
import { formatCad, getShoppingList, shoppingStatusLabel } from "@/lib/planner/queries";

export default async function GroceryPage() {
  const user = await requireUser();
  const list = await getShoppingList(user.id);

  const grouped = list?.items.reduce<Record<string, typeof list.items>>((acc, item) => {
    acc[item.category] ??= [];
    acc[item.category].push(item);
    return acc;
  }, {});

  const copyText =
    list?.items
      .map(
        (item) =>
          `- ${item.name}${item.quantity ? `: ${item.quantity}${item.unit ? ` ${item.unit}` : ""}` : ""} (${shoppingStatusLabel(item.status)})`,
      )
      .join("\n") ?? "";

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionHeader eyebrow="Grocery" title="Weekly shopping list" detail={list?.weekStart} />
            <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
              Built from the next seven days of upcoming meals, excluding pantry staples where possible.
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Best mixed basket for {list?.pricingLocation ?? "Ontario"}:{" "}
              {formatCad(list?.pricingSummary?.mixedBasketTotalCad) ?? "Not priced yet"}
            </p>
          </div>
          <CopyShoppingButton text={copyText} />
        </div>
      </Card>

      <Card>
        <SectionHeader eyebrow="Pricing" title="Weekly local deal scan" />
        <p className="mt-4 text-sm leading-7 text-slate-500 dark:text-slate-400">
          Grocery pricing is estimated weekly for London, Ontario style shopping across Costco, Walmart, No Frills, and Food Basics. These are planning estimates based on local store profiles and rotating promo assumptions, not live flyer scraping.
        </p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200/80 p-4 dark:border-white/10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
              Best mixed basket
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatCad(list?.pricingSummary?.mixedBasketTotalCad) ?? "N/A"}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Cheapest item-by-item combination this week.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 p-4 dark:border-white/10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
              Best single store
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {list?.pricingSummary?.bestSingleStore?.storeName ?? "N/A"}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {formatCad(list?.pricingSummary?.bestSingleStore?.totalCad) ?? "Not priced yet"}
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 p-4 dark:border-white/10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
              Costco comparison
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
              {formatCad(list?.estimatedTotalCostCad) ?? "N/A"}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Bulk-basket reference stored with the plan.
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <SectionHeader eyebrow="Add item" title="Manual addition" />
        <form action={addShoppingItemAction} className="mt-5 grid gap-3 md:grid-cols-[1.1fr_0.5fr_0.45fr_1fr_auto]">
          <input type="hidden" name="listId" value={list?.id} />
          <input
            name="name"
            placeholder="Item name"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <input
            name="quantity"
            type="number"
            step="0.5"
            placeholder="Qty"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <input
            name="unit"
            placeholder="Unit"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <input
            name="manualNote"
            placeholder="Note"
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-teal-500 focus:bg-white dark:border-white/10 dark:bg-white/6 dark:text-white"
          />
          <button
            type="submit"
            className="rounded-full bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950"
          >
            Add
          </button>
        </form>
      </Card>

      <div className="space-y-4">
        {Object.entries(grouped ?? {}).map(([category, items]) => (
          <Card key={category}>
            <SectionHeader eyebrow="Category" title={category.replaceAll("_", " ")} />
            <div className="mt-5 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid gap-3 rounded-3xl border border-slate-200/80 p-4 md:grid-cols-[1fr_auto_auto] md:items-center dark:border-white/10"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {item.quantity ? `${item.quantity}${item.unit ? ` ${item.unit}` : ""}` : "No quantity"} · used in{" "}
                      {(item.meals as string[]).join(", ") || "manual item"}
                    </p>
                    {item.estimatedDeal?.bestOffer ? (
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Best deal: {item.estimatedDeal.bestOffer.storeName} ·{" "}
                        {formatCad(item.estimatedDeal.bestOffer.lineCostCad) ?? "N/A"} ·{" "}
                        {item.estimatedDeal.bestOffer.productTitle}
                      </p>
                    ) : null}
                    {item.estimatedDeal?.offers?.length ? (
                      <p className="mt-1 text-xs leading-5 text-slate-400 dark:text-slate-500">
                        {item.estimatedDeal.offers
                          .slice(0, 3)
                          .map(
                            (offer) =>
                              `${offer.storeName} ${formatCad(offer.lineCostCad) ?? "N/A"}`,
                          )
                          .join(" · ")}
                      </p>
                    ) : null}
                    {item.estimatedDeal?.pricingNote ? (
                      <p className="mt-1 text-xs leading-5 text-slate-400 dark:text-slate-500">
                        {item.estimatedDeal.pricingNote}
                      </p>
                    ) : null}
                  </div>

                  <form action={updateShoppingItemStatusAction} className="flex items-center gap-2">
                    <input type="hidden" name="itemId" value={item.id} />
                    <select
                      name="status"
                      defaultValue={item.status}
                      className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none dark:border-white/10 dark:bg-white/6 dark:text-white"
                    >
                      <option value={ShoppingItemStatus.TO_BUY}>To buy</option>
                      <option value={ShoppingItemStatus.ALREADY_HAVE}>Already have</option>
                      <option value={ShoppingItemStatus.PURCHASED}>Bought</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      Save
                    </button>
                  </form>

                  <form action={deleteShoppingItemAction}>
                    <input type="hidden" name="itemId" value={item.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:border-rose-400/20 dark:text-rose-300 dark:hover:bg-rose-400/10"
                    >
                      Remove
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
