"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Menu, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { effectivePrice, getCategories, searchProducts } from "@/lib/services/products";
import { useI18n } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";
import { pick } from "@/i18n/config";

/** What the query is limited to. `kind` decides which filter the shop applies. */
type Scope =
  | { kind: "all" }
  | { kind: "category"; slug: string }
  | { kind: "subcategory"; slug: string; categorySlug: string };

const sameScope = (a: Scope, b: Scope) =>
  a.kind === b.kind && ("slug" in a ? a.slug === (b as typeof a).slug : true);

/*
 * The search bar in the middle header row: a scope menu, the query, and the
 * submit. The scope menu is where the women's and men's ranges live now that
 * the main row carries only Home, Shop, About and Contact.
 *
 * Submitting always lands on the shop, which reads `q`, `category` and
 * `subcategory`, so a scoped search is a real filtered result rather than a
 * plain text match. Typing two or more characters also offers the matching
 * products directly, which is the one thing the old full-screen overlay did
 * that this bar would otherwise have lost.
 */
export default function HeaderSearch({ className }: { className?: string }) {
  const { t, locale, path, money } = useI18n();
  const router = useRouter();
  /* The header renders this twice — once for wide screens, once narrow — so
     the ids have to be unique or `aria-controls` points at two elements. */
  const hitsId = `${useId()}-hits`;

  const categories = getCategories();

  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>({ kind: "all" });
  const [open, setOpen] = useState(false);
  const [showHits, setShowHits] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();

  /* The catalogue is already in the page, so matching runs locally with no
     request of its own. */
  const hits = useMemo(
    () => (trimmed.length < 2 ? [] : searchProducts(trimmed).slice(0, 6)),
    [trimmed],
  );

  const tooShort = trimmed.length > 0 && trimmed.length < 2;
  const noneFound = trimmed.length >= 2 && hits.length === 0;
  const suggesting = showHits && (tooShort || noneFound || hits.length > 0);

  /* One listener closes whichever of the two panels is showing. */
  useEffect(() => {
    if (!open && !showHits) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!wrapper.current?.contains(target)) setOpen(false);
      if (!form.current?.contains(target)) setShowHits(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      setShowHits(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, showHits]);

  const scopeLabel = (() => {
    if (scope.kind === "all") return t.nav.allCategories;
    const category = categories.find(
      (c) => c.slug === (scope.kind === "category" ? scope.slug : scope.categorySlug),
    );
    if (!category) return t.nav.allCategories;
    if (scope.kind === "category") return pick(category.name, locale);
    return (
      pick(
        category.subcategories.find((s) => s.slug === scope.slug)?.name ?? category.name,
        locale,
      )
    );
  })();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    if (scope.kind === "category") params.set("category", scope.slug);
    if (scope.kind === "subcategory") {
      params.set("category", scope.categorySlug);
      params.set("subcategory", scope.slug);
    }
    const search = params.toString();
    router.push(path(search ? `/shop?${search}` : "/shop"));
    setOpen(false);
    setShowHits(false);
  };

  const choose = (next: Scope) => {
    setScope(next);
    setOpen(false);
  };

  return (
    <form
      ref={form}
      noValidate
      onSubmit={submit}
      role="search"
      className={cn("relative", className)}
    >
      <div className="flex h-12 w-full items-stretch overflow-visible rounded-xs border border-ink-200 bg-white focus-within:border-gold-500 focus-within:ring-2 focus-within:ring-gold-200/70">
        {/* Scope */}
        <div ref={wrapper} className="relative flex shrink-0 items-stretch">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-haspopup="menu"
            aria-label={t.nav.browseCategories}
            className="flex items-center gap-2 rounded-s-xs px-3 text-[0.9rem] font-medium text-ink-800 transition-colors hover:bg-gold-50 sm:px-4"
          >
            <Menu className="h-4 w-4 shrink-0" aria-hidden />
            <span className="hidden max-w-[9rem] truncate sm:inline">{scopeLabel}</span>
            <ChevronDown
              className={cn("h-3.5 w-3.5 shrink-0 transition-transform duration-250", open && "rotate-180")}
              aria-hidden
            />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="absolute start-0 top-[calc(100%+0.5rem)] z-50 max-h-[70vh] w-[17rem] overflow-y-auto rounded-card border border-ink-100 bg-white py-2 shadow-lift"
              >
                <ScopeRow
                  active={scope.kind === "all"}
                  onClick={() => choose({ kind: "all" })}
                >
                  {t.nav.allCategories}
                </ScopeRow>

                {categories.map((category) => (
                  <div key={category.slug} className="mt-1 border-t border-ink-100 pt-1">
                    <ScopeRow
                      active={sameScope(scope, { kind: "category", slug: category.slug })}
                      onClick={() => choose({ kind: "category", slug: category.slug })}
                      strong
                    >
                      {pick(category.name, locale)}
                    </ScopeRow>
                    {category.subcategories.map((sub) => (
                      <ScopeRow
                        key={sub.slug}
                        indent
                        active={sameScope(scope, {
                          kind: "subcategory",
                          slug: sub.slug,
                          categorySlug: category.slug,
                        })}
                        onClick={() =>
                          choose({
                            kind: "subcategory",
                            slug: sub.slug,
                            categorySlug: category.slug,
                          })
                        }
                      >
                        {pick(sub.name, locale)}
                      </ScopeRow>
                    ))}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <span className="my-2 w-px shrink-0 bg-ink-100" aria-hidden />

        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setShowHits(true);
          }}
          onFocus={() => setShowHits(true)}
          placeholder={t.nav.searchPlaceholder}
          aria-label={t.nav.search}
          /* A text field that offers a list of matches is a combobox; the
             plain searchbox role does not allow aria-expanded. */
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={suggesting}
          aria-controls={hitsId}
          className="min-w-0 flex-1 bg-transparent px-3 text-base text-ink-900 placeholder:text-ink-400 focus:outline-none sm:px-4"
        />

        {/* The glyph alone, on the brand gold. The word said nothing the
            magnifier does not, and dropping it gives the field the width
            back. The label is still there for screen readers. */}
        <button
          type="submit"
          aria-label={t.nav.search}
          className="flex shrink-0 items-center justify-center rounded-e-xs bg-gold-500 px-5 text-ink-900 transition-colors hover:bg-ink-900 hover:text-ivory sm:px-6"
        >
          <Search className="h-[1.15rem] w-[1.15rem]" aria-hidden />
        </button>
      </div>

      <AnimatePresence>
        {suggesting && (
          <motion.div
            id={hitsId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 max-h-[70vh] overflow-y-auto rounded-card border border-ink-100 bg-white p-2 shadow-lift"
          >
            {tooShort && <p className="px-3 py-3 body-sm">{t.nav.searchHint}</p>}

            {noneFound && (
              <p className="px-3 py-3 body-sm">
                {t.nav.noSearchResults} {t.nav.searchHint}
              </p>
            )}

            {hits.length > 0 && (
              <>
                <p className="eyebrow px-3 pb-1 pt-2">{t.nav.searchResults}</p>
                <ul>
                  {hits.map((product) => (
                    <li key={product.id}>
                      <Link
                        href={path(`/product/${product.slug}`)}
                        onClick={() => setShowHits(false)}
                        className="flex items-center gap-3 rounded-xs p-2 transition-colors hover:bg-gold-50"
                      >
                        <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xs bg-ink-50">
                          <Image
                            src={product.images[0]}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-[1rem] text-ink-900">
                            {pick(product.name, locale)}
                          </span>
                          <span className="mt-0.5 block font-label text-[0.8125rem] text-ink-500">
                            {money(effectivePrice(product))}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

function ScopeRow({
  active,
  strong = false,
  indent = false,
  onClick,
  children,
}: {
  active: boolean;
  strong?: boolean;
  indent?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-3 px-4 py-2.5 text-start text-[0.95rem] transition-colors",
        indent && "ps-8",
        strong && "font-semibold",
        active ? "bg-gold-50 text-gold-700" : "text-ink-700 hover:bg-gold-50",
      )}
    >
      {children}
    </button>
  );
}
