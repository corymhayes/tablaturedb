<script lang="ts">
	import type { PageData } from "./$types";

	import { untrack } from "svelte";
	import { superForm } from "sveltekit-superforms";
	import { zod4Client } from "sveltekit-superforms/adapters";
	import { toast } from "svelte-sonner";

	import { changeEmailSchema, changePasswordSchema } from "$lib/schema";
	import * as Form from "$lib/components/ui/form";
	import { Button } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";

	import DeleteAccountConfirmation from "./delete-account-confirm.svelte";

	let { data }: { data: PageData } = $props();

	const emailSuperForm = superForm(
		untrack(() => data.emailForm),
		{
			validators: zod4Client(changeEmailSchema),
			invalidateAll: false,
			onUpdated({ form }) {
				if (form.message) {
					if (form.valid) toast.success(form.message);
					else toast.error(form.message);
				}
			}
		}
	);

	const passwordSuperForm = superForm(
		untrack(() => data.passwordForm),
		{
			validators: zod4Client(changePasswordSchema),
			invalidateAll: false,
			onUpdated({ form }) {
				if (form.message) {
					if (form.valid) toast.success(form.message);
					else toast.error(form.message);
				}
			}
		}
	);

	const { form: emailFormData, enhance: emailEnhance } = emailSuperForm;
	const { form: passwordFormData, enhance: passwordEnhance } = passwordSuperForm;

	let openConfirmation = $state<boolean>(false);
</script>

<section class="flex max-w-xl flex-col gap-4">
	<h2 class="font-mono text-md font-light uppercase tracking-widest">Account Settings</h2>

	<div class="mt-6">
		<h3 class="font-light uppercase tracking-widest text-sm text-primary">Change email</h3>
	</div>

	<div class="flex flex-col mb-4">
		<span class="text-xs uppercase tracking-widest text-white/50">Current email</span>
		<span class="font-sans text-sm">{data.user.email}</span>
	</div>

	<form class="flex flex-col gap-2 sm:w-100" method="POST" action="?/changeEmail" use:emailEnhance>
		<Form.Field form={emailSuperForm} name="email">
			<Form.Control>
				{#snippet children({ props })}
					<div class="space-y-1.5 flex flex-col gap-2">
						<Form.Label>New email</Form.Label>
						<Input
							{...props}
							type="email"
							autocomplete="email"
							class="font-sans"
							bind:value={$emailFormData.email}
						/>
					</div>
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
		</Form.Field>
		<Form.Field form={emailSuperForm} name="currentPassword">
			<Form.Control>
				{#snippet children({ props })}
					<div class="space-y-1.5 flex flex-col gap-2">
						<Form.Label>Password</Form.Label>
						<Input
							{...props}
							type="password"
							autocomplete="current-password"
							class="font-sans"
							bind:value={$emailFormData.currentPassword}
						/>
					</div>
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
		</Form.Field>

		<Button type="submit" variant="outline" class="w-fit mt-4">Update email</Button>
	</form>

	<div class="w-full h-px bg-border my-6"></div>

	<h3 class="font-light uppercase tracking-widest text-sm text-primary">Change password</h3>

	<form
		class="flex flex-col gap-2 sm:w-100"
		method="POST"
		action="?/changePassword"
		use:passwordEnhance
	>
		<Form.Field form={passwordSuperForm} name="currentPassword">
			<Form.Control>
				{#snippet children({ props })}
					<div class="space-y-1.5 flex flex-col gap-2">
						<Form.Label>Current password</Form.Label>
						<Input
							{...props}
							type="password"
							autocomplete="current-password"
							class="font-sans"
							bind:value={$passwordFormData.currentPassword}
						/>
					</div>
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
		</Form.Field>
		<Form.Field form={passwordSuperForm} name="newPassword" class="space-y-1.5">
			<Form.Control>
				{#snippet children({ props })}
					<div class="space-y-1.5 flex flex-col gap-2">
						<Form.Label>New password</Form.Label>
						<Input
							{...props}
							type="password"
							autocomplete="new-password"
							class="font-sans"
							bind:value={$passwordFormData.newPassword}
						/>
					</div>
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
		</Form.Field>
		<Form.Field form={passwordSuperForm} name="confirmPassword" class="space-y-1.5">
			<Form.Control>
				{#snippet children({ props })}
					<div class="space-y-1.5 flex flex-col gap-2">
						<Form.Label>Confirm password</Form.Label>
						<Input
							{...props}
							type="password"
							autocomplete="new-password"
							class="font-sans"
							bind:value={$passwordFormData.confirmPassword}
						/>
					</div>
				{/snippet}
			</Form.Control>
			<Form.FieldErrors />
		</Form.Field>

		<Button type="submit" variant="outline" class="w-fit mt-4">Update password</Button>
	</form>

	<div class="w-full h-px bg-border my-6"></div>

	<h3 class="font-light uppercase tracking-widest text-sm text-primary">Delete account</h3>

	<DeleteAccountConfirmation />
</section>
