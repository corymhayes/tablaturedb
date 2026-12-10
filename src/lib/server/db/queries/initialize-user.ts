import { and, eq, sql } from "drizzle-orm";

import { db } from "../";
import { instruments, tunings } from "../schema";

export async function initializeUserLibrary(userId: string) {
	const [existingInstrument] = await db
		.select({
			id: instruments.id,
			isDefault: instruments.isDefault
		})
		.from(instruments)
		.where(and(eq(instruments.userId, userId), sql`lower(${instruments.name}) = 'guitar'`))
		.limit(1);

	const instrument =
		existingInstrument ??
		(
			await db
				.insert(instruments)
				.values({
					userId,
					name: "Guitar",
					isDefault: true
				})
				.returning({
					id: instruments.id,
					isDefault: instruments.isDefault
				})
		)[0];

	if (!instrument) {
		throw new Error("Unable to initialize Guitar");
	}

	const [existingTuning] = await db
		.select({
			id: tunings.id,
			isDefault: tunings.isDefault
		})
		.from(tunings)
		.where(
			and(
				eq(tunings.userId, userId),
				eq(tunings.instrumentId, instrument.id),
				sql`lower(${tunings.name}) = 'standard'`
			)
		)
		.limit(1);

	if (!existingTuning) {
		await db.insert(tunings).values({
			userId,
			instrumentId: instrument.id,
			name: "Standard",
			notes: "E A D G B E",
			isDefault: true
		});
	}
}
