"use client";

import { CheckCircle2, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthProvider";
import { countries } from "@/data/regions";
import { useI18n } from "@/i18n/LocaleProvider";
import type { AddressInput } from "@/lib/services/accounts";
import { cn } from "@/lib/utils";
import type { SavedAddress } from "@/types";
import { pick } from "@/i18n/config";

/* Personal details and the address book, on one page. */

export default function ProfileView() {
  const { t } = useI18n();

  return (
    <section>
      <h1 className="heading-md">{t.profile.title}</h1>
      <p className="body-base mt-3">{t.profile.text}</p>

      <PersonalDetails />
      <AddressBook />
    </section>
  );
}

/* ---------- Personal details ---------- */

function PersonalDetails() {
  const { t } = useI18n();
  const { account, updateProfile } = useAuth();

  const [form, setForm] = useState({
    firstName: account?.firstName ?? "",
    lastName: account?.lastName ?? "",
    phone: account?.phone ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [saved, setSaved] = useState(false);

  if (!account) return null;

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false);
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    const next: Record<string, string | undefined> = {};
    if (!form.firstName.trim()) next.firstName = t.profile.nameRequired;
    if (!form.lastName.trim()) next.lastName = t.profile.nameRequired;

    const digits = form.phone.replace(/[^\d]/g, "");
    if (!form.phone.trim()) next.phone = t.profile.phoneRequired;
    else if (digits.length < 8 || digits.length > 15) next.phone = t.profile.invalidPhone;

    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    if (await updateProfile(form)) setSaved(true);
  }

  return (
    <div className="card mt-10 p-5 sm:p-6">
      <p className="eyebrow mb-1">{t.profile.personalTitle}</p>
      <p className="body-sm mb-6">{t.profile.personalText}</p>

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label={t.profile.firstName}
            autoComplete="given-name"
            value={form.firstName}
            onChange={set("firstName")}
            error={errors.firstName}
            required
          />
          <Input
            label={t.profile.lastName}
            autoComplete="family-name"
            value={form.lastName}
            onChange={set("lastName")}
            error={errors.lastName}
            required
          />
        </div>

        <Input
          type="email"
          label={t.profile.email}
          value={account.email}
          readOnly
          disabled
          hint={t.profile.emailFixed}
          className="bg-ink-50 text-ink-500"
        />

        <Input
          type="tel"
          label={t.profile.phone}
          autoComplete="tel"
          dir="ltr"
          value={form.phone}
          onChange={set("phone")}
          error={errors.phone}
          required
        />

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" variant="primary">
            {t.common.saveChanges}
          </Button>
          {saved && (
            <span
              role="status"
              className="flex items-center gap-2 text-[0.9rem] text-emerald-500"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              {t.profile.saved}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}

/* ---------- Address book ---------- */

function AddressBook() {
  const { t } = useI18n();
  const { account, deleteAddress, setDefaultAddress } = useAuth();

  const [editing, setEditing] = useState<SavedAddress | null>(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!account) return null;

  const close = () => {
    setEditing(null);
    setAdding(false);
  };

  return (
    <div className="mt-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">{t.addresses.title}</p>
          <p className="body-sm">{t.addresses.text}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setNotice(null);
            setAdding(true);
          }}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          {t.addresses.addNew}
        </Button>
      </div>

      {notice && (
        <p role="status" className="mb-5 flex items-center gap-2 text-[0.9rem] text-emerald-500">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          {notice}
        </p>
      )}

      {account.addresses.length === 0 ? (
        <div className="rounded-xs border border-dashed border-ink-200 bg-white px-6 py-10 text-center">
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-gold-50 text-gold-500">
            <MapPin className="h-5 w-5" aria-hidden />
          </span>
          <p className="heading-sm">{t.addresses.empty}</p>
          <p className="body-sm mt-2">{t.addresses.emptyText}</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {account.addresses.map((entry) => (
            <li
              key={entry.id}
              className={cn(
                "rounded-card flex flex-col border bg-white p-5",
                entry.isDefault ? "border-gold-300" : "border-ink-100",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="font-label text-[0.85rem] uppercase tracking-wider2 text-ink-900">
                  {entry.label}
                </p>
                {entry.isDefault && <span className="badge badge-outline">{t.addresses.defaultBadge}</span>}
              </div>

              <address className="mt-3 not-italic text-[0.92rem] leading-relaxed text-ink-600">
                <span className="block text-ink-900">{entry.fullName}</span>
                <span className="block">{entry.address}</span>
                {entry.apartment && <span className="block">{entry.apartment}</span>}
                <span className="block">
                  {entry.city}, {entry.state} {entry.postalCode}
                </span>
                <span className="block">{entry.country}</span>
                <span className="mt-1 block text-ink-500" dir="ltr">
                  {entry.phone}
                </span>
              </address>

              <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setNotice(null);
                    setEditing(entry);
                  }}
                  className="inline-flex min-h-11 items-center gap-1.5 px-2 text-[0.85rem] text-ink-600 transition-colors hover:text-gold-700 sm:min-h-0 sm:py-1"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden />
                  {t.common.edit}
                </button>

                {!entry.isDefault && (
                  <button
                    type="button"
                    onClick={() => {
                      void setDefaultAddress(entry.id);
                      setNotice(t.addresses.saved);
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 px-2 text-[0.85rem] text-ink-600 transition-colors hover:text-gold-700 sm:min-h-0 sm:py-1"
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden />
                    {t.addresses.makeDefault}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(t.addresses.deleteConfirm)) {
                      void deleteAddress(entry.id);
                      setNotice(t.addresses.removed);
                    }
                  }}
                  className="inline-flex min-h-11 items-center gap-1.5 px-2 text-[0.85rem] text-ink-500 transition-colors hover:text-berry-500 sm:min-h-0 sm:py-1"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  {t.common.delete}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={adding || editing !== null}
        onClose={close}
        title={editing ? t.addresses.editTitle : t.addresses.newTitle}
      >
        <AddressForm
          key={editing?.id ?? "new"}
          entry={editing}
          onDone={() => {
            setNotice(t.addresses.saved);
            close();
          }}
        />
      </Modal>
    </div>
  );
}

/* ---------- Address form ---------- */

function AddressForm({
  entry,
  onDone,
}: {
  entry: SavedAddress | null;
  onDone: () => void;
}) {
  const { t, locale } = useI18n();
  const { saveAddress } = useAuth();

  const [form, setForm] = useState({
    label: entry?.label ?? "",
    fullName: entry?.fullName ?? "",
    phone: entry?.phone ?? "",
    address: entry?.address ?? "",
    apartment: entry?.apartment ?? "",
    city: entry?.city ?? "",
    state: entry?.state ?? "",
    country: entry?.country ?? "",
    postalCode: entry?.postalCode ?? "",
    isDefault: entry?.isDefault ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    const next: Record<string, string | undefined> = {};
    if (!form.label.trim()) next.label = t.addresses.labelRequired;
    if (!form.fullName.trim()) next.fullName = t.addresses.nameRequired;

    const digits = form.phone.replace(/[^\d]/g, "");
    if (!form.phone.trim()) next.phone = t.addresses.phoneRequired;
    else if (digits.length < 8 || digits.length > 15) next.phone = t.addresses.invalidPhone;

    if (!form.address.trim()) next.address = t.addresses.addressRequired;
    if (!form.city.trim()) next.city = t.addresses.cityRequired;
    if (!form.state.trim()) next.state = t.addresses.stateRequired;
    if (!form.country.trim()) next.country = t.addresses.countryRequired;

    if (!form.postalCode.trim()) next.postalCode = t.addresses.postalRequired;
    else if (!/^[A-Za-z0-9][A-Za-z0-9\s-]{2,9}$/.test(form.postalCode.trim())) {
      next.postalCode = t.addresses.invalidPostal;
    }

    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    const payload: AddressInput = {
      label: form.label.trim(),
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      apartment: form.apartment.trim() || undefined,
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country,
      postalCode: form.postalCode.trim(),
      isDefault: form.isDefault,
    };

    if (await saveAddress(payload, entry?.id)) onDone();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Input
        label={t.addresses.label}
        placeholder={t.addresses.labelPlaceholder}
        value={form.label}
        onChange={set("label")}
        error={errors.label}
        required
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label={t.addresses.fullName}
          autoComplete="name"
          value={form.fullName}
          onChange={set("fullName")}
          error={errors.fullName}
          required
        />
        <Input
          type="tel"
          label={t.addresses.phone}
          autoComplete="tel"
          dir="ltr"
          value={form.phone}
          onChange={set("phone")}
          error={errors.phone}
          required
        />
      </div>

      <Input
        label={t.addresses.address}
        autoComplete="street-address"
        value={form.address}
        onChange={set("address")}
        error={errors.address}
        required
      />

      <Input
        label={t.addresses.apartment}
        value={form.apartment}
        onChange={set("apartment")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label={t.addresses.city}
          autoComplete="address-level2"
          value={form.city}
          onChange={set("city")}
          error={errors.city}
          required
        />
        <Input
          label={t.addresses.state}
          autoComplete="address-level1"
          value={form.state}
          onChange={set("state")}
          error={errors.state}
          required
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label={t.addresses.country}
          placeholder={t.addresses.country}
          options={countries.map((c) => ({ value: c.name.en, label: pick(c.name, locale) }))}
          value={form.country}
          onChange={set("country")}
          error={errors.country}
          required
        />
        <Input
          label={t.addresses.postalCode}
          autoComplete="postal-code"
          dir="ltr"
          value={form.postalCode}
          onChange={set("postalCode")}
          error={errors.postalCode}
          required
        />
      </div>

      <label className="flex cursor-pointer items-center gap-3 py-1 text-[0.92rem] text-ink-700">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => setForm((prev) => ({ ...prev, isDefault: e.target.checked }))}
          className="h-4 w-4 shrink-0 rounded-xs border-ink-200 text-gold-500 focus:ring-gold-300"
        />
        {t.addresses.makeDefault}
      </label>

      <Button type="submit" variant="primary" fullWidth>
        {t.common.save}
      </Button>
    </form>
  );
}
