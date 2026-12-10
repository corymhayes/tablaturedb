import type { Actions, PageServerLoad } from "./$types";

import * as Sentry from "@sentry/sveltekit";
import { redirect } from "@sveltejs/kit";
import { zod4 } from "sveltekit-superforms/adapters";
import { fail, message, superValidate } from "sveltekit-superforms";

import { auth } from "$lib/server/auth";
import { addTabSchema, addTuningSchema, editTuningSchema, updateTabSchema } from "$lib/schema";
import { insertTab, insertTuning } from "$lib/server/db/queries/insert";
import {
	selectInstruments,
	selectTab,
	selectTuning,
	selectTuningById,
	selectUniqueTuning
} from "$lib/server/db/queries/select";
import { updateTuning } from "$lib/server/db/queries/update";
import { deleteTuning } from "$lib/server/db/queries/delete";
import { db } from "$lib/server/db";
import { deleteTabAction, toggleFavoriteAction, updateTabAction } from "$lib/server/tab-actions";

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) {
		return redirect(302, "/");
	}

	const addTabForm = await superValidate(zod4(addTabSchema));
	const updateTabForm = await superValidate(zod4(updateTabSchema));
	const addTuningForm = await superValidate(zod4(addTuningSchema));
	const editTuningForm = await superValidate(zod4(editTuningSchema));
	const tabs = await selectTab(db, event.locals.user.id);
	const tunings = await selectTuning(db, event.locals.user.id);
	const instruments = await selectInstruments(db, event.locals.user.id);

	return {
		user: event.locals.user,
		tabs,
		tunings,
		instruments,
		form: addTabForm,
		updateTabForm,
		addTuningForm,
		editTuningForm
	};
};

export const actions: Actions = {
	signOut: async (event) => {
		await auth.api.signOut({
			headers: event.request.headers
		});

		return redirect(302, "/");
	},
	addTab: async ({ request, locals }) => {
		const form = await superValidate(request, zod4(addTabSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		if (!locals.user) {
			return message(form, "You are not authorized to add this tab.", { status: 401 });
		}

		try {
			let instrumentId: string | null = null;
			const tuningId = form.data.tuning ?? null;

			if (tuningId) {
				const selectedTuning = await selectTuningById(db, tuningId, locals.user.id);

				if (selectedTuning.length === 0 || !selectedTuning[0].instrumentId) {
					return message(form, "Could not add the tab. Please try again.", { status: 400 });
				}

				instrumentId = selectedTuning[0].instrumentId;
			}

			await insertTab(db, {
				song: form.data.song,
				artist: form.data.artist ?? null,
				instrumentId,
				tuningId,
				link: form.data.link ?? null,
				userId: locals.user.id
			});
		} catch (error) {
			Sentry.captureException(error);

			return message(form, "Could not add the tab. Please try again.", { status: 500 });
		}

		return { form };
	},
	updateTab: updateTabAction,
	deleteTab: deleteTabAction,
	addTuning: async ({ request, locals }) => {
		const form = await superValidate(request, zod4(addTuningSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		if (!locals.user) {
			return message(form, "You are not authorized to add this tuning.", { status: 401 });
		}

		try {
			const userInstruments = await selectInstruments(db, locals.user.id);
			const instrumentIsOwned = userInstruments.some(
				(instrument) => instrument.id === form.data.instrumentId
			);

			if (!instrumentIsOwned) {
				return message(form, "Choose an instrument from your account", { status: 400 });
			}

			const existing = await selectUniqueTuning(
				db,
				locals.user.id,
				form.data.instrumentId,
				form.data.tuning
			);

			if (existing.length > 0) {
				return message(form, "This tuning already exists", { status: 409 });
			}

			// const defaultInstrument = await selectDefaultInstrument(db, locals.user.id);

			// if (defaultInstrument.length === 0) {
			// 	return message(form, "No default instrument is configured.", { status: 400 });
			// }

			const result = await insertTuning(db, {
				name: form.data.tuning,
				userId: locals.user.id,
				instrumentId: form.data.instrumentId,
				notes: form.data.notes,
				isDefault: false
			});

			return { form, newTuningId: result?.id };
		} catch (error) {
			Sentry.captureException(error);

			return message(form, "Could not add the tuning. Please try again.", { status: 500 });
		}
	},
	editTuning: async ({ request, locals }) => {
		const form = await superValidate(request, zod4(editTuningSchema));

		if (!form.valid) {
			return fail(400, { form });
		}

		if (!locals.user) {
			return message(form, "You are not authorized to update this tuning.", { status: 401 });
		}

		const { id, name } = form.data;

		try {
			const result = await updateTuning(db, id, locals.user.id, { name });
			if (result.length === 0) {
				return message(form, "Could not update this tuning. Please try again.", { status: 403 });
			}
		} catch (error) {
			Sentry.captureException(error);

			return message(form, "Could not edit the tuning. Please try again.", { status: 500 });
		}

		return { form };
	},
	deleteTuning: async ({ request, locals }) => {
		const data = await request.formData();
		const id = data.get("id");

		if (!id || typeof id !== "string") {
			return fail(400, { message: "Invalid tuning id" });
		}

		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		try {
			const result = await deleteTuning(db, id, locals.user.id);
			if (result.length === 0) {
				return fail(403, { message: "You cannot delete this tuning" });
			}
		} catch (error) {
			Sentry.captureException(error);
			return fail(500, { message: "Failed to delete tuning" });
		}

		return { success: true };
	},
	toggleFavorite: toggleFavoriteAction
};
