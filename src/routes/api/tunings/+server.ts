import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import * as Sentry from "@sentry/sveltekit";

import { addTuningSchema } from "$lib/schema";
import { db } from "$lib/server/db";
import { insertTuning } from "$lib/server/db/queries/insert";
import { selectInstruments, selectUniqueTuning } from "$lib/server/db/queries/select";

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) {
		return json({ message: "You are not authorized to add this tuning." }, { status: 401 });
	}

	const formData = await request.formData();
	const parsed = addTuningSchema.safeParse(Object.fromEntries(formData));

	if (!parsed.success) {
		return json({ message: "Please check the tuning details and try again." }, { status: 400 });
	}

	const userId = locals.user.id;
	const { instrumentId, tuning, notes } = parsed.data;

	try {
		const userInstruments = await selectInstruments(db, userId);
		const ownsInstrument = userInstruments.some((item) => item.id === instrumentId);

		if (!ownsInstrument) {
			return json({ message: "Choose an instrument from your account." }, { status: 400 });
		}

		const existing = await selectUniqueTuning(db, userId, instrumentId, tuning);

		if (existing.length > 0) {
			return json({ message: "This tuning already exists." }, { status: 409 });
		}

		const result = await insertTuning(db, {
			name: tuning,
			userId,
			instrumentId,
			notes,
			isDefault: false
		});

		return json({
			success: true,
			tuning: {
				id: result?.id,
				name: result?.name,
				instrumentId
			}
		});
	} catch (error) {
		Sentry.captureException(error);
		return json({ message: "Could not add the tuning. Please try again." }, { status: 500 });
	}
};
