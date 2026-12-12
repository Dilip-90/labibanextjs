"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useI18n } from "@/i18n/LocaleProvider";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  /** In-app path without the locale prefix, e.g. "/shop". */
  to: string;
};

/** Link that prefixes the active locale, so every route stays in-language. */
export function LocaleLink({ to, ...rest }: Props) {
  const { path } = useI18n();
  return <Link href={path(to)} {...rest} />;
}
