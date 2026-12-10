import type { Actions, PageServerLoad } from "./$types";

import { fail, redirect } from "@sveltejs/kit";
import { APIError } from "better-auth";
import { zod4 } from "sveltekit-superforms/adapters";
import { message, superValidate } from "sveltekit-superforms";

import { auth } from "$lib/server/auth";
import { changeEmailSchema, changePasswordSchema } from "$lib/schema";

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		throw redirect(302, "/");
	}

	return {
		user: locals.user,
		emailForm: await superValidate(zod4(changeEmailSchema)),
		passwordForm: await superValidate(zod4(changePasswordSchema))
	};
};

export const actions: Actions = {
	changeEmail: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const form = await superValidate(request, zod4(changeEmailSchema));

		if (!form.valid) {
			return fail(400, { emailForm: form });
		}

		try {
			const verified = await auth.api.verifyPassword({
				body: {
					password: form.data.currentPassword
				},
				headers: request.headers
			});

			if (!verified.status) {
				return fail(400, {
					emailForm: form,
					message: "Invalid password"
				});
			}

			await auth.api.changeEmail({
				body: {
					newEmail: form.data.email,
					callbackURL: "/settings/account"
				},
				headers: request.headers
			});

			return message(form, "Email verification sent");
		} catch (error) {
			if (error instanceof APIError) {
				return message(form, error.message, { status: 400 });
			}

			return message(form, "Unable to change email", { status: 500 });
		}
	},

	changePassword: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { message: "Unauthorized" });
		}

		const form = await superValidate(request, zod4(changePasswordSchema));

		if (!form.valid) {
			return fail(400, { passwordForm: form });
		}

		try {
			await auth.api.changePassword({
				body: {
					currentPassword: form.data.currentPassword,
					newPassword: form.data.newPassword,
					revokeOtherSessions: true
				},
				headers: request.headers
			});

			return message(form, "Password updated");
		} catch (error) {
			if (error instanceof APIError) {
				return message(form, error.message, { status: 400 });
			}

			return message(form, "Unable to change password", { status: 500 });
		}
	}
};
