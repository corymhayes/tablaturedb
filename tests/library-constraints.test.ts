import { afterEach, describe, expect, it } from "vitest";
import { inArray } from "drizzle-orm";
import { randomUUID } from "node:crypto";

import { testDb } from "./helpers/test-db";
import { instruments, tunings, user } from "../src/lib/server/db/schema";

const createdUserIds: string[] = [];

afterEach(async () => {
	if (createdUserIds.length > 0) {
		await testDb.delete(user).where(inArray(user.id, createdUserIds));
		createdUserIds.length = 0;
	}
});

async function createUser() {
	const userId = `test-user-${randomUUID()}`;

	await testDb.insert(user).values({
		id: userId,
		name: "Constraint Test User",
		email: `${userId}@example.com`,
		emailVerified: true
	});

	createdUserIds.push(userId);

	return userId;
}

describe("library database constraints", () => {
	it("rejects duplicate instrument names case-insensitively", async () => {
		const userId = await createUser();

		await testDb.insert(instruments).values({
			userId,
			name: "Guitar",
			isDefault: true
		});

		await expect(
			testDb.insert(instruments).values({
				userId,
				name: "guitar",
				isDefault: false
			})
		).rejects.toThrow();
	});

	it("allows only one default instrument per user", async () => {
		const userId = await createUser();

		await testDb.insert(instruments).values({
			userId,
			name: "Guitar",
			isDefault: true
		});

		await expect(
			testDb.insert(instruments).values({
				userId,
				name: "Bass",
				isDefault: true
			})
		).rejects.toThrow();
	});

	it("rejects duplicate tuning names within an instrument", async () => {
		const userId = await createUser();

		const [instrument] = await testDb
			.insert(instruments)
			.values({
				userId,
				name: "Guitar",
				isDefault: true
			})
			.returning({ id: instruments.id });

		await testDb.insert(tunings).values({
			userId,
			instrumentId: instrument.id,
			name: "Standard",
			notes: "E A D G B E",
			isDefault: true
		});

		await expect(
			testDb.insert(tunings).values({
				userId,
				instrumentId: instrument.id,
				name: "standard",
				notes: "E A D G B E",
				isDefault: false
			})
		).rejects.toThrow();
	});
});
