import { dataDb } from "@/db";
import { instrumentsTable } from "@/db/datadb-schema";
import { inArray } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { ASSET_TYPES, createAssetRegistry } from "./registry";
import type { Instrument } from "./types";

export const getInstruments = unstable_cache(
  async (): Promise<Instrument[]> => {
    const instruments = await dataDb
      .select({
        symbol: instrumentsTable.symbol,
        assetType: instrumentsTable.assetType,
        name: instrumentsTable.name,
        sector: instrumentsTable.sector,
        issuer: instrumentsTable.issuer,
        category: instrumentsTable.category,
        isETF: instrumentsTable.isETF,
      })
      .from(instrumentsTable)
      .where(inArray(instrumentsTable.assetType, ASSET_TYPES));
    if (instruments.length === 0) throw new Error("The instruments table has no supported rows");
    return instruments;
  },
  ["instruments"],
  { revalidate: 60 * 60, tags: ["instruments"] }
);

export const getAssets = cache(async () => createAssetRegistry(await getInstruments()));
