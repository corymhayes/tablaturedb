import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

import * as Sentry from "@sentry/sveltekit";
import { addTabSchema } from "$lib/schema";
import { db } from "$lib/server/db";
import { insertTab } from "$lib/server/db/queries/insert";
import { selectTuningById } from "$lib/server/db/queries/select";
import { z } from "zod";

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ message: "You are not authorized to add this tab." }, { status: 401 });
	}

	const formData = await request.formData();
	const parsed = addTabSchema.safeParse(Object.fromEntries(formData));

	if (!parsed.success) {
		return json(
			{
				message: "Please check the tab details and try again.",
				errors: z.flattenError(parsed.error).fieldErrors
			},
			{ status: 400 }
		);
	}

	const userId = locals.user.id;
	const tuningId = parsed.data.tuning ?? null;
	let instrumentId: string | null = null;

	if (tuningId) {
		const selectedTuning = await selectTuningById(db, tuningId, userId);

		if (!selectedTuning[0]?.instrumentId) {
			return json({ message: "Choose a tuning from your account." }, { status: 400 });
		}

		instrumentId = selectedTuning[0].instrumentId;
	}

	try {
		const tab = await insertTab(db, {
			song: parsed.data.song,
			artist: parsed.data.artist ?? null,
			instrumentId,
			tuningId,
			link: parsed.data.link ?? null,
			userId
		});

		return json({ success: true, tabId: tab?.id });
	} catch (error) {
		Sentry.captureException(error);
		return json({ message: "Could not add the tab. Please try again." }, { status: 500 });
	}
};
