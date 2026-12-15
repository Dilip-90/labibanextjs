import { cache } from "react";

import type { Catalogue } from "@/types";

import { CATALOGUE_API_URL, fetchCatalogue } from "./api";
import { bundledCatalogue } from "./bundled";
import { setCatalogue } from "./store";

/*
 * Loads the catalogue for a server render and makes it the active one, so the
 * synchronous reads the pages and components already perform are answered from
 * the database.
 *
 * Call it at the top of anything that touches the catalogue on the server —
 * a layout, a page, `generateMetadata`, `generateStaticParams`. It is cheap to
 * call repeatedly: `cache` collapses every call in one render into a single
 * load, and across renders Next's own fetch cache answers for as long as
 * CATALOGUE_REVALIDATE allows.
 *
 * The load is deliberately NOT memoised for the life of the process. A page
 * that regenerates has to see the catalogue as it stands now, or an edit made
 * in the database would never reach a running server.
 *
 * Server side only. It pulls in the bundled fallback, which has no place in the
 * browser bundle, so no client component may import this module; client code
 * gets the catalogue from `CatalogueProvider` instead.
 */

let warned = false;

export const ensureCatalogue = cache(async (): Promise<Catalogue> => {
  try {
    const catalogue = await fetchCatalogue();
    setCatalogue(catalogue);

    return catalogue;
  } catch (error) {
    /*
     * No database reachable — a deployment without one, or XAMPP stopped. The
     * build still has to produce a working shop, so fall back to the catalogue
     * bundled with the code and say so once.
     */
    if (!warned) {
      warned = true;
      console.warn(
        `[catalogue] ${CATALOGUE_API_URL} did not answer (${
          error instanceof Error ? error.message : String(error)
        }); using the catalogue bundled with this build.`,
      );
    }

    const catalogue = bundledCatalogue();
    setCatalogue(catalogue);

    return catalogue;
  }
});
