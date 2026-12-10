import { afterEach, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { inArray } from "drizzle-orm";

import { testDb } from "./helpers/test-db";
import { insertTab } from "../src/lib/server/db/queries/insert";
import { selectTabById } from "../src/lib/server/db/queries/select";
import { updateTab } from "../src/lib/server/db/queries/update";
import { tablatures, user } from "../src/lib/server/db/schema";

const createdUserIds: string[] = [];
const createdTabIds: string[] = [];

afterEach(async () => {
	if (createdTabIds.length > 0) {
		await testDb.delete(tablatures).where(inArray(tablatures.id, createdTabIds));

		createdTabIds.length = 0;
	}

	if (createdUserIds.length > 0) {
		await testDb.delete(user).where(inArray(user.id, createdUserIds));

		createdUserIds.length = 0;
	}
});

describe("tab ownership", () => {
	it("allows a user to update their own tab", async () => {
		const userId = `user-${randomUUID()}`;

		await testDb.insert(user).values({
			id: userId,
			name: "Owner",
			email: `${userId}@example.com`,
			emailVerified: true
		});

		createdUserIds.push(userId);

		const created = await insertTab(testDb, {
			song: "Original Song",
			artist: "Original Artist",
			instrumentId: null,
			tuningId: null,
			link: null,
			userId
		});

		expect(created).toBeDefined();

		if (!created) return;

		const tabId = created.id;
		createdTabIds.push(tabId);

		expect(tabId).toBeDefined();

		if (!tabId) return;

		createdTabIds.push(tabId);

		const result = await updateTab(testDb, tabId, userId, {
			song: "Updated Song",
			artist: null,
			instrumentId: null,
			tuningId: null,
			link: null,
			userId
		});

		expect(result).toHaveLength(1);

		const updatedTab = await selectTabById(testDb, tabId, userId);

		expect(updatedTab[0]?.song).toBe("Updated Song");
	});
});
