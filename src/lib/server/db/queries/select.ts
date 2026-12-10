import { and, asc, desc, eq, isNull, or, sql } from "drizzle-orm";
import { db, type Database } from "../";
import {
	type SelectInstrument,
	type SelectTab,
	type SelectTuning,
	instruments,
	tablatures,
	tunings
} from "../schema";

export const selectTab = async (db: Database, userId: SelectTab["userId"]) => {
	return db
		.select({
			id: tablatures.id,
			song: tablatures.song,
			artist: tablatures.artist,
			instrument: instruments.name,
			tuning: tunings.name,
			link: tablatures.link,
			isFavorite: tablatures.isFavorite,
			createdAt: tablatures.createdAt,
			userId: tablatures.userId
		})
		.from(tablatures)
		.leftJoin(tunings, eq(tablatures.tuningId, tunings.id))
		.leftJoin(instruments, eq(tablatures.instrumentId, instruments.id))
		.where(eq(tablatures.userId, userId))
		.orderBy(asc(tablatures.artist), asc(tablatures.song));
};

export const selectTabById = async (
	db: Database,
	id: SelectTab["id"],
	userId: SelectTab["userId"]
) => {
	return db
		.select()
		.from(tablatures)
		.where(and(eq(tablatures.id, id), eq(tablatures.userId, userId)));
};

export const selectTuning = async (db: Database, userId: NonNullable<SelectTuning["userId"]>) => {
	return db.select().from(tunings).where(eq(tunings.userId, userId)).orderBy(asc(tunings.name));
};

export const selectUniqueTuning = async (
	db: Database,
	userId: SelectTuning["userId"],
	instrumentId: NonNullable<SelectTuning["instrumentId"]>,
	name: SelectTuning["name"]
) => {
	return db
		.select()
		.from(tunings)
		.where(
			and(
				eq(tunings.userId, userId),
				eq(tunings.instrumentId, instrumentId),
				sql`lower(${tunings.name}) = ${name.toLowerCase()}`
			)
		)
		.orderBy(asc(tunings.name));
};

export const selectInstruments = async (db: Database, userId: SelectInstrument["userId"]) => {
	return db
		.select()
		.from(instruments)
		.where(eq(instruments.userId, userId))
		.orderBy(desc(instruments.isDefault), asc(instruments.name));
};

export const selectDefaultInstrument = async (db: Database, userId: string) => {
	return db
		.select({
			id: instruments.id
		})
		.from(instruments)
		.where(and(eq(instruments.userId, userId), eq(instruments.isDefault, true)))
		.limit(1);
};

export const selectTuningsByInstrument = async (
	db: Database,
	userId: NonNullable<SelectTuning["userId"]>,
	instrumentId: NonNullable<SelectTuning["instrumentId"]>
) => {
	return db
		.select()
		.from(tunings)
		.where(and(eq(tunings.userId, userId), eq(tunings.instrumentId, instrumentId)))
		.orderBy(desc(tunings.isDefault), asc(tunings.name));
};

export const selectTuningById = async (
	db: Database,
	id: NonNullable<SelectTuning["id"]>,
	userId: NonNullable<SelectTuning["userId"]>
) => {
	return db
		.select({
			id: tunings.id,
			instrumentId: tunings.instrumentId
		})
		.from(tunings)
		.where(and(eq(tunings.id, id), eq(tunings.userId, userId)))
		.limit(1);
};

export const selectFavoriteTabs = async (db: Database, userId: SelectTab["userId"]) => {
	return db
		.select({
			id: tablatures.id,
			song: tablatures.song,
			artist: tablatures.artist,
			instrument: instruments.name,
			tuning: tunings.name,
			link: tablatures.link,
			isFavorite: tablatures.isFavorite,
			createdAt: tablatures.createdAt,
			userId: tablatures.userId
		})
		.from(tablatures)
		.leftJoin(tunings, eq(tablatures.tuningId, tunings.id))
		.leftJoin(instruments, eq(tablatures.instrumentId, instruments.id))
		.where(and(eq(tablatures.userId, userId), eq(tablatures.isFavorite, true)))
		.orderBy(asc(tablatures.artist), asc(tablatures.song));
};
