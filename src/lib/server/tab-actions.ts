import type { RequestEvent } from "@sveltejs/kit";

import * as Sentry from "@sentry/sveltekit";
import { fail, message, superValidate } from "sveltekit-superforms";
import { zod4 } from "sveltekit-superforms/adapters";

import { deleteTabSchema, toggleFavoriteSchema, updateTabSchema } from "$lib/schema";
import { db } from "$lib/server/db";
import { selectTabById, selectTuningById } from "$lib/server/db/queries/select";
import { toggleTabFavorite, updateTab } from "$lib/server/db/queries/update";
import { deleteTab } from "./db/queries/delete";

export async function deleteTabAction({ request, locals }: RequestEvent) {
	const form = await superValidate(request, zod4(deleteTabSchema));

	if (!form.valid) {
		return fail(400, { form });
	}

	if (!locals.user) {
		return fail(401, { message: "You are not authorized to delete this tab." });
	}

	try {
		const exisiting = await selectTabById(db, form.data.id, locals.user.id);
		if (exisiting.length === 0) {
			return fail(404, { form });
		}
		const result = await deleteTab(db, form.data.id, locals.user.id);

		if (result.length === 0) {
			return fail(403, { form, message: "You cannot delete this tab" });
		}
	} catch (error) {
		Sentry.captureException(error);
		return fail(500, { form });
	}

	return { success: true };
}

export async function updateTabAction({ request, locals }: RequestEvent) {
	const form = await superValidate(request, zod4(updateTabSchema));

	if (!form.valid) return fail(400, { form });
	if (!locals.user)
		return message(form, "You are not authorized to update this tab.", { status: 401 });

	try {
		const existing = await selectTabById(db, form.data.id, locals.user.id);
		if (existing.length === 0)
			return message(form, "Could not find the tab. Please try again.", { status: 404 });

		const tuningId = form.data.tuning ?? null;
		let instrumentId: string | null = null;

		if (tuningId) {
			const selectedTuning = await selectTuningById(db, tuningId, locals.user.id);

			if (selectedTuning.length === 0 || !selectedTuning[0].instrumentId) {
				return message(form, "Invalid tuning, please try again.", { status: 400 });
			}

			instrumentId = selectedTuning[0].instrumentId;
		}

		const result = await updateTab(db, form.data.id, locals.user.id, {
			song: form.data.song,
			artist: form.data.artist ?? null,
			instrumentId,
			tuningId,
			link: form.data.link ?? null,
			userId: locals.user.id
		});

		if (result.length === 0)
			return message(form, "You are not authorized to update this tab.", { status: 403 });
	} catch (error) {
		Sentry.captureException(error);
		return message(form, "Could not update the tab, please try again.", { status: 500 });
	}

	return { form };
}

export async function toggleFavoriteAction({ request, locals }: RequestEvent) {
	if (!locals.user) {
		return fail(401, { message: "Unauthorized" });
	}

	const formData = await request.formData();

	const parsed = toggleFavoriteSchema.safeParse({
		id: formData.get("id")
	});

	if (!parsed.success) return fail(400, { message: "Invalide tablature" });

	try {
		const updated = await toggleTabFavorite(db, parsed.data.id, locals.user.id);

		if (!updated) return fail(404, { message: "Tablature not found" });

		return {
			isFavorite: updated.isFavorite
		};
	} catch (error) {
		Sentry.captureException(error);
		return fail(500, { message: "Could not update favorite status." });
	}
}
