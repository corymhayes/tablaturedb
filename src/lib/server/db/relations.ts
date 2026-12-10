import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
	user: {
		sessions: r.many.session(),
		accounts: r.many.account(),
		instruments: r.many.instruments(),
		tunings: r.many.tunings(),
		tablatures: r.many.tablatures()
	},

	session: {
		user: r.one.user({
			from: r.session.userId,
			to: r.user.id
		})
	},

	account: {
		user: r.one.user({
			from: r.account.userId,
			to: r.user.id
		})
	},

	instruments: {
		user: r.one.user({
			from: r.instruments.userId,
			to: r.user.id
		}),
		tunings: r.many.tunings(),
		tablatures: r.many.tablatures()
	},

	tunings: {
		user: r.one.user({
			from: r.tunings.userId,
			to: r.user.id
		}),
		instrument: r.one.instruments({
			from: r.tunings.instrumentId,
			to: r.instruments.id
		}),
		tablatures: r.many.tablatures()
	},

	tablatures: {
		user: r.one.user({
			from: r.tablatures.userId,
			to: r.user.id
		}),
		instrument: r.one.instruments({
			from: r.tablatures.instrumentId,
			to: r.instruments.id
		}),
		tuning: r.one.tunings({
			from: r.tablatures.tuningId,
			to: r.tunings.id
		})
	}
}));
