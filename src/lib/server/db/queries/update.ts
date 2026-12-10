import { and, eq } from "drizzle-orm";
import type { Database } from "../";
import {
	type InsertTab,
	type InsertTuning,
	type SelectTab,
	type SelectTuning,
	tablatures,
	tunings
} from "../schema";

export const updateTab = async (
	db: Database,
	id: SelectTab["id"],
	userId: SelectTab["userId"],
	tab: InsertTab
) => {
	return db
		.update(tablatures)
		.set(tab)
		.where(and(eq(tablatures.id, id), eq(tablatures.userId, userId)))
		.returning({ id: tablatures.id });
};

export const updateTuning = async (
	db: Database,
	id: SelectTuning["id"],
	userId: NonNullable<SelectTuning["userId"]>,
	tuning: Pick<InsertTuning, "name">
) => {
	return db
		.update(tunings)
		.set({ name: tuning.name })
		.where(and(eq(tunings.id, id), eq(tunings.userId, userId)))
		.returning({ id: tunings.id });
};

export const toggleTabFavorite = async (
	db: Database,
	id: SelectTab["id"],
	userId: NonNullable<SelectTab["userId"]>
) => {
	const existing = await db
		.select({ isFavorite: tablatures.isFavorite })
		.from(tablatures)
		.where(and(eq(tablatures.id, id), eq(tablatures.userId, userId)))
		.limit(1);

	const [updated] = await db
		.update(tablatures)
		.set({
			isFavorite: !existing[0].isFavorite,
			updatedAt: new Date()
		})
		.where(and(eq(tablatures.id, id), eq(tablatures.userId, userId)))
		.returning({
			isFavorite: tablatures.isFavorite
		});

	return updated;
};
