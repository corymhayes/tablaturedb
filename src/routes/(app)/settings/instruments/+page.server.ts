import type { Actions, PageServerLoad } from "./$types";
import { fail, redirect } from "@sveltejs/kit";
import { and, eq, or, sql } from "drizzle-orm";

import { db } from "$lib/server/db";
import { selectInstruments } from "$lib/server/db/queries/select";
import { instruments, tablatures, tunings } from "$lib/server/db/schema";
import {
	addInstrumentSchema,
	deleteInstrumentSchema,
	editInstrumentSchema,
	setDefaultInstrumentSchema
} from "$lib/schema";

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		throw redirect(302, "/");
	}

	return {
		instruments: await selectInstruments(db, locals.user.id)
	};
};

export const actions: Actions = {
	addInstrument: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const formData = await request.formData();
		const parsed = addInstrumentSchema.safeParse({
			instrument: formData.get("instrument")
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? "Invalid instrument"
			});
		}

		const name = parsed.data.instrument;

		const existing = await db
			.select({ id: instruments.id })
			.from(instruments)
			.where(
				sql`${instruments.userId} = ${locals.user.id}
					AND lower(${instruments.name}) = lower(${name})`
			)
			.limit(1);

		if (existing.length > 0) {
			return fail(409, { message: `${name} already exists` });
		}

		const [instrument] = await db
			.insert(instruments)
			.values({
				userId: locals.user.id,
				name,
				isDefault: false
			})
			.returning({ id: instruments.id });

		if (!instrument) {
			return fail(500, { message: "Unable to create instrument" });
		}

		await db.insert(tunings).values({
			userId: locals.user.id,
			instrumentId: instrument.id,
			name: "Standard",
			notes: "E A D G B E",
			isDefault: true
		});

		return { success: true };
	},
	editInstrument: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const formData = await request.formData();

		const parsed = editInstrumentSchema.safeParse({
			id: formData.get("id"),
			instrument: formData.get("instrument")
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? "Invalid instrument"
			});
		}

		const { id, instrument: name } = parsed.data;

		const duplicate = await db
			.select({ id: instruments.id })
			.from(instruments)
			.where(
				sql`${instruments.userId} = ${locals.user.id}
				AND lower(${instruments.name}) = lower(${name})
				AND ${instruments.id} <> ${id}`
			)
			.limit(1);

		if (duplicate.length > 0) {
			return fail(409, { message: `${name} already exists` });
		}

		const updated = await db
			.update(instruments)
			.set({
				name,
				updatedAt: new Date()
			})
			.where(and(eq(instruments.id, id), eq(instruments.userId, locals.user.id)))
			.returning({ id: instruments.id });

		if (updated.length === 0) {
			return fail(404, { message: "Instrument not found" });
		}

		return { success: true };
	},
	setDefaultInstrument: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const formData = await request.formData();

		const parsed = setDefaultInstrumentSchema.safeParse({
			id: formData.get("id")
		});

		if (!parsed.success) {
			return fail(400, { message: "Invalid instrument" });
		}

		const instrument = await db
			.select({ id: instruments.id })
			.from(instruments)
			.where(and(eq(instruments.id, parsed.data.id), eq(instruments.userId, locals.user.id)))
			.limit(1);

		if (instrument.length === 0) {
			return fail(404, { message: "Instrument not found" });
		}

		await db
			.update(instruments)
			.set({
				isDefault: false,
				updatedAt: new Date()
			})
			.where(eq(instruments.userId, locals.user.id));

		await db
			.update(instruments)
			.set({
				isDefault: true,
				updatedAt: new Date()
			})
			.where(and(eq(instruments.id, parsed.data.id), eq(instruments.userId, locals.user.id)));

		return { success: true };
	},
	deleteInstrument: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const formData = await request.formData();

		const parsed = deleteInstrumentSchema.safeParse({
			id: formData.get("id")
		});

		if (!parsed.success) {
			return fail(400, { message: "Invalid instrument" });
		}

		const instrumentId = parsed.data.id;

		const [instrument] = await db
			.select({
				id: instruments.id,
				isDefault: instruments.isDefault
			})
			.from(instruments)
			.where(and(eq(instruments.id, instrumentId), eq(instruments.userId, locals.user.id)))
			.limit(1);

		if (!instrument) {
			return fail(404, { message: "Instrument not found" });
		}

		if (instrument.isDefault) {
			return fail(409, {
				message: "Set another instrument as default before deleting this one"
			});
		}

		const instrumentCount = await db
			.select({ id: instruments.id })
			.from(instruments)
			.where(eq(instruments.userId, locals.user.id));

		if (instrumentCount.length <= 1) {
			return fail(409, {
				message: "You must keep at least one instrument"
			});
		}

		const referencedTab = await db
			.select({ id: tablatures.id })
			.from(tablatures)
			.leftJoin(tunings, eq(tablatures.tuningId, tunings.id))
			.where(
				and(
					eq(tablatures.userId, locals.user.id),
					or(eq(tablatures.instrumentId, instrumentId), eq(tunings.instrumentId, instrumentId))
				)
			)
			.limit(1);

		if (referencedTab.length > 0) {
			return fail(409, {
				message: "This instrument is used by an existing tablature"
			});
		}

		await db
			.delete(instruments)
			.where(and(eq(instruments.id, instrumentId), eq(instruments.userId, locals.user.id)));

		return { success: true };
	}
};
