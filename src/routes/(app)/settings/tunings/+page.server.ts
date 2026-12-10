import type { PageServerLoad } from "./$types";

import { fail, redirect } from "@sveltejs/kit";
import { and, eq, sql } from "drizzle-orm";

import { db } from "$lib/server/db";
import {
	addManagedTuningSchema,
	deleteTuningSchema,
	editManagedTuningSchema,
	setDefaultTuningSchema
} from "$lib/schema";
import { instruments, tablatures, tunings } from "$lib/server/db/schema";
import { selectInstruments, selectTuning } from "$lib/server/db/queries/select";

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		throw redirect(302, "/");
	}

	const [instruments, tunings] = await Promise.all([
		selectInstruments(db, locals.user.id),
		selectTuning(db, locals.user.id)
	]);

	return {
		instruments,
		tunings
	};
};

export const actions = {
	addTuning: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const formData = await request.formData();

		const parsed = addManagedTuningSchema.safeParse({
			instrumentId: formData.get("instrumentId"),
			tuning: formData.get("tuning"),
			notes: formData.get("notes")
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? "Invalid tuning"
			});
		}

		const { instrumentId, tuning: name, notes } = parsed.data;

		const [instrument] = await db
			.select({ id: instruments.id })
			.from(instruments)
			.where(and(eq(instruments.id, instrumentId), eq(instruments.userId, locals.user.id)))
			.limit(1);

		if (!instrument) {
			return fail(404, { message: "Instrument not found" });
		}

		const duplicate = await db
			.select({ id: tunings.id })
			.from(tunings)
			.where(
				sql`${tunings.instrumentId} = ${instrumentId}::uuid
					AND lower(${tunings.name}) = lower(${name})`
			)
			.limit(1);

		if (duplicate.length > 0) {
			return fail(409, { message: `${name} already exists` });
		}

		await db.insert(tunings).values({
			userId: locals.user.id,
			instrumentId,
			name,
			notes,
			isDefault: false
		});

		return { success: true };
	},
	editTuning: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const formData = await request.formData();

		const parsed = editManagedTuningSchema.safeParse({
			id: formData.get("id"),
			instrumentId: formData.get("instrumentId"),
			tuning: formData.get("tuning"),
			notes: formData.get("notes")
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? "Invalid tuning"
			});
		}

		const { id, instrumentId, tuning: name, notes } = parsed.data;

		const duplicate = await db
			.select({ id: tunings.id })
			.from(tunings)
			.where(
				sql`${tunings.instrumentId} = ${instrumentId}::uuid
				AND lower(${tunings.name}) = lower(${name})
				AND ${tunings.id} <> ${id}::uuid`
			)
			.limit(1);

		if (duplicate.length > 0) {
			return fail(409, { message: `${name} already exists` });
		}

		const updated = await db
			.update(tunings)
			.set({
				name,
				notes,
				updatedAt: new Date()
			})
			.where(
				and(
					eq(tunings.id, id),
					eq(tunings.userId, locals.user.id),
					eq(tunings.instrumentId, instrumentId)
				)
			)
			.returning({ id: tunings.id });

		if (updated.length === 0) {
			return fail(404, { message: "Tuning not found" });
		}

		return { success: true };
	},
	deleteTuning: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const formData = await request.formData();

		const parsed = deleteTuningSchema.safeParse({
			id: formData.get("id")
		});

		if (!parsed.success) {
			return fail(400, { message: "Invalid tuning" });
		}

		const tuningId = parsed.data.id;

		const [tuning] = await db
			.select({
				id: tunings.id,
				instrumentId: tunings.instrumentId,
				isDefault: tunings.isDefault
			})
			.from(tunings)
			.where(and(eq(tunings.id, tuningId), eq(tunings.userId, locals.user.id)))
			.limit(1);

		if (!tuning || !tuning.instrumentId) {
			return fail(404, { message: "Tuning not found" });
		}

		if (tuning.isDefault) {
			return fail(409, {
				message: "Set another tuning as default before deleting this one"
			});
		}

		const instrumentTunings = await db
			.select({ id: tunings.id })
			.from(tunings)
			.where(eq(tunings.instrumentId, tuning.instrumentId));

		if (instrumentTunings.length <= 1) {
			return fail(409, {
				message: "Each instrument must have at least one tuning"
			});
		}

		const referenced = await db
			.select({ id: tablatures.id })
			.from(tablatures)
			.where(eq(tablatures.tuningId, tuning.id))
			.limit(1);

		if (referenced.length > 0) {
			return fail(409, {
				message: "This tuning is used by an existing tablature"
			});
		}

		await db
			.delete(tunings)
			.where(and(eq(tunings.id, tuning.id), eq(tunings.userId, locals.user.id)));

		return { success: true };
	},
	setDefaultTuning: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const formData = await request.formData();

		const parsed = setDefaultTuningSchema.safeParse({
			id: formData.get("id")
		});

		if (!parsed.success) {
			return fail(400, { message: "Invalid tuning" });
		}

		const tuningId = parsed.data.id;

		const [tuning] = await db
			.select({
				id: tunings.id,
				instrumentId: tunings.instrumentId
			})
			.from(tunings)
			.where(and(eq(tunings.id, tuningId), eq(tunings.userId, locals.user.id)))
			.limit(1);

		if (!tuning || !tuning.instrumentId) {
			return fail(404, { message: "Tuning not found" });
		}

		await db
			.update(tunings)
			.set({
				isDefault: false,
				updatedAt: new Date()
			})
			.where(eq(tunings.instrumentId, tuning.instrumentId));

		await db
			.update(tunings)
			.set({
				isDefault: true,
				updatedAt: new Date()
			})
			.where(and(eq(tunings.id, tuning.id), eq(tunings.userId, locals.user.id)));

		return { success: true };
	}
};
