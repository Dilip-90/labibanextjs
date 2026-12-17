"use client";

import { Info, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, RadioCard, Select } from "@/components/ui/Field";
import { EmptyState, ProductGridSkeleton } from "@/components/ui/Primitives";
import { useAuth } from "@/context/AuthProvider";
import { useStore } from "@/context/StoreProvider";
import { useI18n } from "@/i18n/LocaleProvider";
import { countries } from "@/data/regions";
import { defaultAddress, toCheckoutAddress } from "@/lib/services/accounts";
import { cacheOrder, refreshMyOrders } from "@/lib/services/orderStore";
import {
  calculateTotals,
  deliveryMethods,
  paymentMethods,
  placeOrder as submitOrder,
} from "@/lib/services/orders";
import { REQUIRE_SIGN_IN } from "@/lib/access";
import { returnToQuery } from "@/lib/returnTo";
import type { AccountProfile, DeliveryMethodId, PaymentMethodId } from "@/types";
import { pick } from "@/i18n/config";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  apartment: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
};

const EMPTY_FORM: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  apartment: "",
  city: "",
  state: "",
  country: "SA",
  postalCode: "",
};

/** Country names are stored on saved addresses; the form works in codes. */
const countryCode = (name: string) =>
  countries.find((country) => country.name.en === name)?.code ?? EMPTY_FORM.country;

/** Pre-fills the form from the signed-in profile and its default address. */
function initialForm(account: AccountProfile | null): FormState {
  if (!account) return EMPTY_FORM;
  const saved = defaultAddress(account);
  const address = saved ? toCheckoutAddress(saved) : null;

  return {
    ...EMPTY_FORM,
    firstName: saved?.fullName.split(" ")[0] ?? account.firstName,
    lastName:
      saved?.fullName.split(" ").slice(1).join(" ") || account.lastName,
    email: account.email,
    phone: saved?.phone ?? account.phone,
    address: address?.address ?? "",
    apartment: address?.apartment ?? "",
    city: address?.city ?? "",
    state: address?.state ?? "",
    country: address ? countryCode(address.country) : EMPTY_FORM.country,
    postalCode: address?.postalCode ?? "",
  };
}

function CheckoutForm({ account }: { account: AccountProfile | null }) {
  const { t, locale, path, money, currency } = useI18n();
  const { items, coupon, clearCart } = useStore();
  const router = useRouter();

  const [form, setForm] = useState<FormState>(() => initialForm(account));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {},
  );
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<DeliveryMethodId>("standard");
  const [payment, setPayment] = useState<PaymentMethodId>("cod");
  const [placing, setPlacing] = useState(false);

  if (items.length === 0) {
    return (
      <div className="container-lx">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden />}
          title={t.checkout.emptyCart}
          text={t.checkout.emptyCartText}
          action={
            <ButtonLink href={path("/shop")} variant="gold">
              {t.cart.continueShopping}
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const totals = calculateTotals(items, {
    deliveryMethod: delivery,
    couponCode: coupon?.code,
  });

  const set = (key: keyof FormState) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setSummaryError(null);
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    const required: (keyof FormState)[] = [
      "firstName",
      "lastName",
      "email",
      "phone",
      "address",
      "city",
      "state",
      "country",
      "postalCode",
    ];

    required.forEach((key) => {
      if (!form[key].trim()) next[key] = t.checkout.required;
    });

    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = t.checkout.invalidEmail;
    }

    const digits = form.phone.replace(/[^\d]/g, "");
    if (form.phone.trim() && (digits.length < 8 || digits.length > 15)) {
      next.phone = t.checkout.invalidPhone;
    }

    if (
      form.postalCode.trim() &&
      !/^[A-Za-z0-9][A-Za-z0-9\s-]{2,9}$/.test(form.postalCode.trim())
    ) {
      next.postalCode = t.checkout.invalidPostal;
    }

    setErrors(next);
    if (Object.keys(next).length > 0) {
      setSummaryError(t.checkout.fixErrors);
      return false;
    }
    return true;
  };

  const placeOrder = async () => {
    if (!validate()) return;
    setPlacing(true);
    setSummaryError(null);

    const result = await submitOrder({
      items,
      customer: {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      },
      address: {
        address: form.address.trim(),
        apartment: form.apartment.trim() || undefined,
        city: form.city.trim(),
        state: form.state.trim(),
        country:
          countries.find((c) => c.code === form.country)?.name.en ??
          form.country,
        postalCode: form.postalCode.trim(),
      },
      deliveryMethod: delivery,
      paymentMethod: payment,
      couponCode: coupon?.code,
      currency,
      locale,
    });

    /*
     * The shop prices the order and holds the stock, so it can refuse one —
     * a size that sold out while the basket sat open, for instance. Keep the
     * basket and say so rather than clearing it and losing the customer's work.
     */
    if (!result.ok) {
      setPlacing(false);
      setSummaryError(result.message);
      return;
    }

    /*
     * Hand the order straight to the store so the confirmation page can show
     * it without a second round trip, and let the account's order list know
     * there is a new one.
     */
    cacheOrder(result.order);
    refreshMyOrders();

    clearCart();
    router.push(path(`/order-confirmation/${result.order.orderNumber}`));
  };

  return (
    <div className="container-lx py-section-sm">
      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void placeOrder();
          }}
        >
          {/* Contact */}
          <fieldset>
            <legend className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.checkout.contactInfo}
            </legend>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Input
                label={t.checkout.firstName}
                required
                value={form.firstName}
                error={errors.firstName}
                autoComplete="given-name"
                onChange={(event) => set("firstName")(event.target.value)}
              />
              <Input
                label={t.checkout.lastName}
                required
                value={form.lastName}
                error={errors.lastName}
                autoComplete="family-name"
                onChange={(event) => set("lastName")(event.target.value)}
              />
              <Input
                label={t.checkout.email}
                type="email"
                required
                value={form.email}
                error={errors.email}
                autoComplete="email"
                dir="ltr"
                onChange={(event) => set("email")(event.target.value)}
              />
              <Input
                label={t.checkout.phone}
                type="tel"
                required
                value={form.phone}
                error={errors.phone}
                autoComplete="tel"
                dir="ltr"
                onChange={(event) => set("phone")(event.target.value)}
              />
            </div>
          </fieldset>

          {/* Address */}
          <fieldset className="mt-10">
            <legend className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.checkout.deliveryAddress}
            </legend>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Input
                label={t.checkout.address}
                required
                value={form.address}
                error={errors.address}
                autoComplete="street-address"
                wrapperClassName="sm:col-span-2"
                onChange={(event) => set("address")(event.target.value)}
              />
              <Input
                label={t.checkout.apartment}
                value={form.apartment}
                autoComplete="address-line2"
                wrapperClassName="sm:col-span-2"
                onChange={(event) => set("apartment")(event.target.value)}
              />
              <Input
                label={t.checkout.city}
                required
                value={form.city}
                error={errors.city}
                autoComplete="address-level2"
                onChange={(event) => set("city")(event.target.value)}
              />
              <Input
                label={t.checkout.state}
                required
                value={form.state}
                error={errors.state}
                autoComplete="address-level1"
                onChange={(event) => set("state")(event.target.value)}
              />
              <Select
                label={t.checkout.country}
                required
                value={form.country}
                error={errors.country}
                options={countries.map((country) => ({
                  value: country.code,
                  label: pick(country.name, locale),
                }))}
                onChange={(event) => set("country")(event.target.value)}
              />
              <Input
                label={t.checkout.postalCode}
                required
                value={form.postalCode}
                error={errors.postalCode}
                autoComplete="postal-code"
                dir="ltr"
                onChange={(event) => set("postalCode")(event.target.value)}
              />
            </div>
          </fieldset>

          {/* Delivery */}
          <fieldset className="mt-10">
            <legend className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.checkout.deliveryMethod}
            </legend>
            <div className="mt-5 grid gap-3">
              {deliveryMethods.map((method) => (
                <RadioCard
                  key={method.id}
                  name="delivery"
                  checked={delivery === method.id}
                  onChange={() => setDelivery(method.id)}
                  title={pick(method.name, locale)}
                  description={pick(method.description, locale)}
                  meta={
                    method.id === "standard" && totals.shipping === 0
                      ? t.cart.freeShipping
                      : money(method.fee)
                  }
                />
              ))}
            </div>
          </fieldset>

          {/* Payment */}
          <fieldset className="mt-10">
            <legend className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.checkout.paymentMethod}
            </legend>
            <div className="mt-5 grid gap-3">
              {paymentMethods.map((method) => (
                <RadioCard
                  key={method.id}
                  name="payment"
                  checked={payment === method.id}
                  onChange={() => setPayment(method.id)}
                  title={pick(method.name, locale)}
                  description={pick(method.description, locale)}
                />
              ))}
            </div>

            <p className="mt-4 flex items-start gap-2.5 bg-gold-50 px-4 py-3 text-[0.86rem] text-gold-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {t.checkout.demoNotice}
            </p>
          </fieldset>

          {summaryError && (
            <p role="alert" className="mt-6 text-[0.9rem] text-berry-600">
              {summaryError}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row-reverse sm:items-center">
            <Button
              type="submit"
              variant="gold"
              size="lg"
              loading={placing}
              className="sm:flex-1"
            >
              {placing ? t.checkout.placing : t.checkout.placeOrder}
            </Button>
            <ButtonLink href={path("/cart")} variant="outline" size="lg">
              {t.checkout.backToCart}
            </ButtonLink>
          </div>
        </form>

        {/* Summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6">
            <h2 className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
              {t.checkout.orderSummary}
            </h2>

            <ul className="mt-5 divide-y divide-ink-100">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 py-3">
                  <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-card bg-ink-50">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.95rem] text-ink-900">
                      {pick(item.name, locale)}
                    </span>
                    <span className="mt-1 block font-label text-[0.82rem] font-semibold uppercase tracking-wider2 text-ink-600">
                      {item.size} · {pick(item.colorName, locale)} × {item.quantity}
                    </span>
                  </span>
                  <span className="shrink-0 font-label text-[0.9rem] text-ink-900">
                    {money(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-3 border-t border-ink-100 pt-5 text-[0.95rem]">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">{t.cart.subtotal}</dt>
                <dd className="text-ink-900">{money(totals.subtotal)}</dd>
              </div>
              {totals.productDiscount > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-500">{t.cart.productDiscount}</dt>
                  <dd className="text-emerald-500">
                    − {money(totals.productDiscount)}
                  </dd>
                </div>
              )}
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-500">{t.cart.couponDiscount}</dt>
                  <dd className="text-emerald-500">
                    − {money(totals.couponDiscount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">{t.cart.shipping}</dt>
                <dd className="text-ink-900">
                  {totals.shipping === 0
                    ? t.cart.freeShipping
                    : money(totals.shipping)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-baseline justify-between border-t border-ink-100 pt-5">
              <span className="font-label text-[0.86rem] uppercase tracking-wider2 text-ink-800">
                {t.cart.total}
              </span>
              <span className="font-label text-[1.3rem] text-ink-900">
                {money(totals.total)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutView() {
  const { hydrated } = useStore();
  const { ready, signedIn, account } = useAuth();
  const { path } = useI18n();
  const router = useRouter();

  /*
   * An order belongs to a customer, so checkout is for signed-in visitors.
   * Whoever arrives without a session — from the cart, from Buy now, from a
   * typed address — is sent to sign in, and the sign-in page brings them back
   * here afterwards.
   *
   * `replace` rather than `push`: checkout never becomes a history entry a
   * guest can step back into, so Back from the sign-in page returns to the
   * page they were shopping on.
   *
   * That gate is held open for now, so a guest reaches the form and can place
   * an order as a guest; the fields simply start empty, since there is no
   * account to pre-fill them from. See src/lib/access.ts.
   */
  useEffect(() => {
    if (REQUIRE_SIGN_IN && ready && !signedIn) {
      router.replace(path(`/login${returnToQuery("/checkout")}`));
    }
  }, [ready, signedIn, router, path]);

  // Wait for both stores so the form can be pre-filled in its initial state
  // rather than patched in an effect after the first paint. While the gate is
  // on a guest keeps waiting too, so the form never flashes up before the
  // redirect lands.
  if (!hydrated || !ready || (REQUIRE_SIGN_IN && !signedIn)) {
    return (
      <div className="container-lx py-section-sm">
        <ProductGridSkeleton count={3} />
      </div>
    );
  }

  return <CheckoutForm key={account?.email ?? "guest"} account={account} />;
}
