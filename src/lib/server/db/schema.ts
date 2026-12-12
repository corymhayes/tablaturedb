import { sql } from "drizzle-orm";
import {
	boolean,
	index,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified").default(false).notNull(),
	image: text("image"),
	onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at")
		.defaultNow()
		.$onUpdate(() => /* @__PURE__ */ new Date())
		.notNull()
});

export const session = pgTable(
	"session",
	{
		id: text("id").primaryKey(),
		expiresAt: timestamp("expires_at").notNull(),
		token: text("token").notNull().unique(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull(),
		ipAddress: text("ip_address"),
		userAgent: text("user_agent"),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" })
	},
	(table) => [index("session_userId_idx").on(table.userId)]
);

export const account = pgTable(
	"account",
	{
		id: text("id").primaryKey(),
		accountId: text("account_id").notNull(),
		providerId: text("provider_id").notNull(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		accessToken: text("access_token"),
		refreshToken: text("refresh_token"),
		idToken: text("id_token"),
		accessTokenExpiresAt: timestamp("access_token_expires_at"),
		refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
		scope: text("scope"),
		password: text("password"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull()
	},
	(table) => [index("account_userId_idx").on(table.userId)]
);

export const verification = pgTable(
	"verification",
	{
		id: text("id").primaryKey(),
		identifier: text("identifier").notNull(),
		value: text("value").notNull(),
		expiresAt: timestamp("expires_at").notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull()
	},
	(table) => [index("verification_identifier_idx").on(table.identifier)]
);

export const instruments = pgTable(
	"instruments",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		name: varchar("name", { length: 100 }).notNull(),
		isDefault: boolean("is_default").default(false).notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull()
	},
	(table) => [
		index("instruments_user_id_idx").on(table.userId),
		uniqueIndex("instruments_user_name_unique").on(table.userId, sql`lower(${table.name})`),
		uniqueIndex("instruments_one_default_per_user")
			.on(table.userId)
			.where(sql`${table.isDefault} = true`)
	]
);

export const tunings = pgTable(
	"tunings",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),

		instrumentId: uuid("instrument_id")
			.notNull()
			.references(() => instruments.id, { onDelete: "cascade" }),
		notes: varchar("notes", { length: 255 }).notNull(),
		name: varchar("name", { length: 100 }).notNull(),
		isDefault: boolean("is_default").default(false).notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull()
	},
	(table) => [
		index("tunings_user_id_idx").on(table.userId),
		index("tunings_instrument_id_idx").on(table.instrumentId),
		uniqueIndex("tunings_instrument_name_unique").on(table.instrumentId, sql`lower(${table.name})`),
		uniqueIndex("tunings_one_default_per_instrument")
			.on(table.instrumentId)
			.where(sql`${table.isDefault} = true`)
	]
);

export const tablatures = pgTable(
	"tablatures",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		song: varchar("song", { length: 255 }).notNull(),
		artist: varchar("artist", { length: 255 }),
		instrumentId: uuid("instrument_id").references(() => instruments.id, { onDelete: "restrict" }),
		tuningId: uuid("tuning_id").references(() => tunings.id, {
			onDelete: "restrict"
		}),
		link: text("link"),
		isFavorite: boolean("is_favorite").default(false).notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" })
	},
	(table) => [
		index("tablatures_user_id_idx").on(table.userId),
		index("tablatures_instrument_id_idx").on(table.instrumentId),
		index("tablatures_tuning_id_idx").on(table.tuningId)
	]
);

export type InsertInstrument = typeof instruments.$inferInsert;
export type SelectInstrument = typeof instruments.$inferSelect;

export type InsertTuning = typeof tunings.$inferInsert;
export type SelectTuning = typeof tunings.$inferSelect;

export type InsertTab = typeof tablatures.$inferInsert;
export type SelectTab = typeof tablatures.$inferSelect;
