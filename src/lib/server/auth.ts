import {
	BETTER_AUTH_URL,
	BETTER_AUTH_SECRET,
	GITHUB_CLIENT_ID,
	GITHUB_CLIENT_SECRET,
	GOOGLE_CLIENT_ID,
	GOOGLE_CLIENT_SECRET
} from "$env/static/private";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { db } from "./db";
import { getRequestEvent } from "$app/server";
import { resend } from "./resend";
import { initializeUserLibrary } from "./db/queries/initialize-user";
import * as Sentry from "@sentry/sveltekit";

export const auth = betterAuth({
	baseURL: BETTER_AUTH_URL,
	secret: BETTER_AUTH_SECRET,
	user: {
		changeEmail: {
			enabled: true,
			sendChangeEmailConfirmation: async ({ user, newEmail, url }) => {
				void resend.emails.send({
					from: "TablatureDB <support@corymhayes.com>",
					to: user.email,
					subject: "Verify your email",
					template: {
						id: "change-email-1",
						variables: {
							first_name: user.name,
							new_email: newEmail,
							verification_url: url
						}
					}
				});
			}
		},
		deleteUser: {
			enabled: true,
			sendDeleteAccountVerification: async ({ user, url }) => {
				const { error } = await resend.emails.send({
					from: "TablatureDB <support@corymhayes.com>",
					to: user.email,
					subject: "Delete your account",
					template: {
						id: "delete-account-1",
						variables: {
							first_name: user.name,
							delete_account_url: url
						}
					}
				});

				if (error) {
					throw new Error(`Email send failed: ${error.message}`);
				}
			}
		}
	},
	databaseHooks: {
		user: {
			create: {
				after: async (user) => {
					await initializeUserLibrary(user.id);
				}
			}
		}
	},
	database: drizzleAdapter(db, {
		provider: "pg"
	}),
	emailAndPassword: {
		enabled: true,
		requireEmailVerification: true,
		sendResetPassword: async ({ user, token }) => {
			const { error } = await resend.emails.send({
				from: "TablatureDB <support@corymhayes.com>",
				to: user.email,
				subject: "Reset your password",
				template: {
					id: "reset-password",
					variables: {
						first_name: user.name,
						verification_url: `${BETTER_AUTH_URL}/reset-password?token=${token}`
					}
				}
			});

			if (error) {
				throw new Error(`Email send failed: ${error.message}`);
			}
		},
		onPasswordReset: async ({ user }) => {
			try {
				const { error } = await resend.emails.send({
					from: "TablatureDB <support@corymhayes.com>",
					to: user.email,
					subject: "Your TablatureDB password was changed",
					template: {
						id: "password-reset-confirmation",
						variables: {
							first_name: user.name
						}
					}
				});

				if (error) {
					Sentry.captureException(
						new Error(`Password confirmation email failed: ${error.message}`)
					);
				}
			} catch (error) {
				Sentry.captureException(error);
			}
		}
	},
	emailVerification: {
		sendVerificationEmail: async ({ user, url }) => {
			const { error } = await resend.emails.send({
				from: "TablatureDB <support@corymhayes.com>",
				to: user.email,
				subject: "Verify your email",
				template: {
					id: "verify-email-1",
					variables: {
						first_name: user.name,
						verification_url: url
					}
				}
			});

			if (error) {
				throw new Error(`Email send failed: ${error.message}`);
			}
		},
		sendOnSignUp: true,
		autoSignInAfterVerification: true
	},
	socialProviders: {
		github: {
			clientId: GITHUB_CLIENT_ID,
			clientSecret: GITHUB_CLIENT_SECRET
		},
		google: {
			clientId: GOOGLE_CLIENT_ID,
			clientSecret: GOOGLE_CLIENT_SECRET
		}
	},
	plugins: [sveltekitCookies(getRequestEvent)]
});
