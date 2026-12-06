import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { db } from "./index";
import { brandKits, designs, folders, users } from "./schema";
import {
  buildSeedTemplates,
  buildSeedUserProjects,
  SEED_BRAND_KITS,
  SEED_FOLDERS,
} from "@/lib/templates-seed";
import { CREATOR_EMAIL, CREATOR_NAME } from "@/lib/types";

let seedPromise: Promise<void> | null = null;
let seededOnce = false;

export async function ensureSeeded(): Promise<void> {
  if (seededOnce) return;
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const [{ value: tplCount }] = await db.select({ value: count() }).from(designs);
      if (tplCount >= 12) {
        seededOnce = true;
        return;
      }

      // Ensure creator account exists
      const passwordHash = await bcrypt.hash("14SD006-QSL-2026!", 10);
      await db
        .insert(users)
        .values({
          id: "usr-14sd006-bruno",
          name: CREATOR_NAME,
          email: CREATOR_EMAIL,
          callsign: "14SD006",
          passwordHash,
          role: "admin",
        })
        .onConflictDoNothing();

      // Seed folders
      for (const f of SEED_FOLDERS) {
        await db
          .insert(folders)
          .values({
            id: f.id,
            userId: "usr-14sd006-bruno",
            name: f.name,
            color: f.color,
          })
          .onConflictDoNothing();
      }

      // Seed brand kits
      for (const bk of SEED_BRAND_KITS) {
        await db
          .insert(brandKits)
          .values({
            id: bk.id,
            userId: "usr-14sd006-bruno",
            name: bk.name,
            isDefault: bk.isDefault,
            colorsJson: bk.colorsJson,
            fontsJson: bk.fontsJson,
            logosJson: bk.logosJson,
          })
          .onConflictDoNothing();
      }

      // Seed 12 templates + 3 starter designs
      const templates = buildSeedTemplates();
      const projects = buildSeedUserProjects(templates);

      for (const item of [...templates, ...projects]) {
        await db
          .insert(designs)
          .values({
            id: item.id,
            userId: "usr-14sd006-bruno",
            folderId: item.folderId ?? null,
            title: item.title,
            category: item.category,
            width: item.width,
            height: item.height,
            unit: item.unit,
            pagesJson: item.pagesJson,
            thumbnailUrl: item.thumbnailUrl ?? null,
            isTemplate: item.isTemplate,
            isStarred: item.isStarred ?? false,
            isTrashed: false,
            isPublic: item.isTemplate,
            allowTemplateCopy: true,
            tags: item.tags,
          })
          .onConflictDoNothing();
      }

      seededOnce = true;
    } catch (err) {
      seedPromise = null;
      console.error("[ensureSeeded] error:", err);
      throw err;
    }
  })();

  return seedPromise;
}
