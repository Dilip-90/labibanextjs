"use client";

import { UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Primitives";
import { useI18n } from "@/i18n/LocaleProvider";
import { returnToQuery } from "@/lib/returnTo";

/*
 * What a visitor sees in place of a page that belongs to an account: the
 * order history and the wishlist. One component so the two read alike and the
 * wording is changed in one place.
 *
 * It does not redirect. A visitor who followed a link deserves to be told why
 * the page is not showing, and to choose for themselves whether to sign in.
 * `next` is the page they were trying to reach, so signing in brings them back
 * to it rather than leaving them on the dashboard.
 */
export function SignInRequired({
  title,
  text,
  next,
}: {
  title: string;
  text: string;
  next?: string;
}) {
  const { t, path } = useI18n();

  return (
    <div className="container-lx">
      <EmptyState
        icon={<UserRound className="h-6 w-6" aria-hidden />}
        title={title}
        text={text}
        action={
          <ButtonLink href={path(`/login${next ? returnToQuery(next) : ""}`)} variant="primary">
            {t.account.signInCta}
          </ButtonLink>
        }
      />
    </div>
  );
}
