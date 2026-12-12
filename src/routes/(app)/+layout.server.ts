import type { LayoutServerLoad } from "./$types";
import { redirect } from "@sveltejs/kit";

import { zod4 } from "sveltekit-superforms/adapters";
import { superValidate } from "sveltekit-superforms";

import { addTabSchema, addTuningSchema } from "$lib/schema";
import { db } from "$lib/server/db";
import { selectInstruments, selectTuning } from "$lib/server/db/queries/select";

export const load: LayoutServerLoad = async ({ locals }) => {
	if (!locals.user) {
		throw redirect(303, "/login");
	}

	const addTabForm = await superValidate(zod4(addTabSchema));
	const addTuningForm = await superValidate(zod4(addTuningSchema));
	const tunings = await selectTuning(db, locals.user.id);
	const instruments = await selectInstruments(db, locals.user.id);

	return {
		user: locals.user,
		addTabForm,
		addTuningForm,
		tunings,
		instruments
	};
};
