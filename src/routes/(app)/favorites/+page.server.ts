import type { Actions, PageServerLoad } from "./$types";
import { redirect } from "@sveltejs/kit";
import { superValidate } from "sveltekit-superforms";
import { zod4 } from "sveltekit-superforms/adapters";

import { addTuningSchema, updateTabSchema } from "$lib/schema";
import { db } from "$lib/server/db";
import { selectFavoriteTabs, selectInstruments, selectTuning } from "$lib/server/db/queries/select";
import { deleteTabAction, toggleFavoriteAction, updateTabAction } from "$lib/server/tab-actions";

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		throw redirect(303, "/login");
	}

	const updateTabForm = await superValidate(zod4(updateTabSchema));
	const addTuningForm = await superValidate(zod4(addTuningSchema));

	return {
		tabs: await selectFavoriteTabs(db, locals.user.id),
		tunings: await selectTuning(db, locals.user.id),
		instruments: await selectInstruments(db, locals.user.id),
		updateTabForm,
		addTuningForm
	};
};

export const actions: Actions = {
	deleteTab: deleteTabAction,
	toggleFavorite: toggleFavoriteAction,
	updateTab: updateTabAction
};
