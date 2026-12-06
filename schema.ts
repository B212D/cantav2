import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import type {
  BrandColor,
  BrandFonts,
  BrandLogo,
  DesignPage,
  MeasureUnit,
} from "@/lib/types";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  callsign: text("callsign"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("creator"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const folders = pgTable("folders", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#7D2AE8"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const designs = pgTable("designs", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  folderId: text("folder_id").references(() => folders.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  category: text("category").notNull().default("Carte QSL"),
  width: integer("width").notNull().default(1400),
  height: integer("height").notNull().default(900),
  unit: text("unit").$type<MeasureUnit>().notNull().default("mm"),
  pagesJson: jsonb("pages_json").$type<DesignPage[]>().notNull(),
  thumbnailUrl: text("thumbnail_url"),
  isTemplate: boolean("is_template").notNull().default(false),
  isStarred: boolean("is_starred").notNull().default(false),
  isTrashed: boolean("is_trashed").notNull().default(false),
  trashedAt: timestamp("trashed_at"),
  shareToken: text("share_token").unique(),
  isPublic: boolean("is_public").notNull().default(false),
  allowTemplateCopy: boolean("allow_template_copy").notNull().default(true),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const designVersions = pgTable("design_versions", {
  id: text("id").primaryKey(),
  designId: text("design_id")
    .notNull()
    .references(() => designs.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  pagesJson: jsonb("pages_json").$type<DesignPage[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const designComments = pgTable("design_comments", {
  id: text("id").primaryKey(),
  designId: text("design_id")
    .notNull()
    .references(() => designs.id, { onDelete: "cascade" }),
  pageIndex: integer("page_index").notNull().default(0),
  authorName: text("author_name").notNull(),
  authorEmail: text("author_email"),
  body: text("body").notNull(),
  x: integer("x"),
  y: integer("y"),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const brandKits = pgTable("brand_kits", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  colorsJson: jsonb("colors_json").$type<BrandColor[]>().notNull(),
  fontsJson: jsonb("fonts_json").$type<BrandFonts>().notNull(),
  logosJson: jsonb("logos_json").$type<BrandLogo[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const uploadedAssets = pgTable("uploaded_assets", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  assetType: text("asset_type")
    .$type<"image" | "logo" | "svg" | "cutout">()
    .notNull()
    .default("image"),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  width: integer("width"),
  height: integer("height"),
  fileData: text("file_data").notNull(), // base64 stored durably in Postgres and streamed at /api/uploads/[id]/file
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
