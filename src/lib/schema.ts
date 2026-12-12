import { z } from "zod";

const optionalUrl = z.preprocess(
	(value) => {
		if (typeof value === "string" && value.trim() === "") {
			return null;
		}

		return value;
	},
	z
		.url({ protocol: /^https?$/ })
		.max(2048)
		.normalize()
		.nullable()
);

const optionalTuningId = z
	.string()
	.trim()
	.pipe(z.uuid("Invalid tuning"))
	.nullable()
	.optional()
	.or(z.literal("").transform(() => null));

export const loginSchema = z.object({
	email: z.email(),
	password: z.string().min(8, "Password must be at least 8 characters")
});

export const signupSchema = z
	.object({
		firstName: z.string().trim().min(1, "First name is required"),
		lastName: z.string().trim().min(1, "Last name is required"),
		email: z.email(),
		password: z.string().min(8, "Password must be at least 8 characters"),
		confirmPassword: z.string().min(8, "Password must be at least 8 characters")
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"]
	});

export const addTabSchema = z.object({
	song: z.string().trim().min(1, "Song is required"),
	artist: z
		.string()
		.trim()
		.max(255)
		.transform((value) => value || null)
		.optional(),
	tuning: optionalTuningId,
	link: optionalUrl
});

export const updateTabSchema = z.object({
	id: z.string(),
	song: z.string().trim().min(1, "Song is required"),
	artist: z
		.string()
		.trim()
		.max(255)
		.transform((value) => value || null)
		.optional(),
	tuning: optionalTuningId,
	link: optionalUrl
});

export const deleteTabSchema = z.object({
	id: z.string()
});

export const forgotPasswordSchema = z.object({
	email: z.email()
});

export const resetPasswordSchema = z
	.object({
		password: z.string().min(8, "Password must be at least 8 characters"),
		confirmPassword: z.string().min(8)
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"]
	});

export const changeEmailSchema = z.object({
	email: z.email(),
	currentPassword: z.string().min(8, "Password must be at least 8 characters")
});

export const changePasswordSchema = z
	.object({
		currentPassword: z.string().min(8, "Password must be at least 8 characters"),
		newPassword: z.string().min(8, "Password must be at least 8 characters"),
		confirmPassword: z.string().min(8)
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"]
	});

export const addTuningSchema = z.object({
	instrumentId: z.string().uuid("Choose an instrument"),
	tuning: z.string().trim().min(1, "Tuning is required").max(50),
	notes: z.string().trim().min(1, "Notes are required").max(255)
});

export const editTuningSchema = z.object({
	id: z.string(),
	name: z.string().trim().min(1, "Tuning name is required").max(50)
});

export const deleteTuningSchema = z.object({
	id: z.string().uuid()
});

export const setDefaultTuningSchema = z.object({
	id: z.string().uuid()
});

export const addInstrumentSchema = z.object({
	instrument: z.string().trim().min(1, "Instrument is required").max(100)
});

export const editInstrumentSchema = z.object({
	id: z.string().uuid(),
	instrument: z.string().trim().min(1, "Instrument is required").max(100)
});

export const setDefaultInstrumentSchema = z.object({
	id: z.string().uuid()
});

export const deleteInstrumentSchema = z.object({
	id: z.string().uuid()
});

export const addManagedTuningSchema = z.object({
	instrumentId: z.string().uuid(),
	tuning: z.string().trim().min(1, "Tuning is required").max(100),
	notes: z.string().trim().min(1, "Notes are required").max(255)
});

export const editManagedTuningSchema = z.object({
	id: z.string().uuid(),
	instrumentId: z.string().uuid(),
	tuning: z.string().trim().min(1, "Tuning is required").max(100),
	notes: z.string().trim().min(1, "Notes are required").max(255)
});

export const toggleFavoriteSchema = z.object({
	id: z.string().uuid()
});

export const completeOnboardingSchema = z.object({
	instrument: z.enum(["Guitar", "Bass"]),
	tuningName: z.string().trim().min(1).max(100),
	notes: z.string().trim().min(1).max(100)
});

export type LoginSchema = typeof loginSchema;
export type SignupSchema = typeof signupSchema;
export type AddTabSchema = typeof addTabSchema;
export type UpdateTabSchema = typeof updateTabSchema;
export type DeleteTabSchema = typeof deleteTabSchema;
export type ForgotPasswordSchema = typeof forgotPasswordSchema;
export type ResetPasswordSchema = typeof resetPasswordSchema;
export type ChangeEmailSchema = typeof changeEmailSchema;
export type NewPasswordSchema = typeof changePasswordSchema;
export type AddTuningSchema = typeof addTuningSchema;
export type EditTuningSchema = typeof editTuningSchema;
export type CompleteOnboardingSchema = typeof completeOnboardingSchema;
