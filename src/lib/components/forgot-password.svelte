<script lang="ts">
	import type { ForgotPasswordSchema } from "$lib/schema";
	import type { SuperValidated, Infer } from "sveltekit-superforms";

	import { untrack } from "svelte";
	import { toast } from "svelte-sonner";
	import { superForm } from "sveltekit-superforms";
	import { zod4Client } from "sveltekit-superforms/adapters";

	import { forgotPasswordSchema } from "$lib/schema";

	import * as Dialog from "$lib/components/ui/dialog/index.js";
	import * as Form from "$lib/components/ui/form";
	import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { Spinner } from "$lib/components/ui/spinner";

	let {
		form: initialForm
	}: {
		form: SuperValidated<Infer<ForgotPasswordSchema>>;
	} = $props();

	let loading = $state(false);
	let open = $state(false);

	const form = superForm(
		untrack(() => initialForm),
		{
			validators: zod4Client(forgotPasswordSchema),
			onSubmit() {
				loading = true;
			},
			onResult() {
				loading = false;
			},
			onUpdated({ form }) {
				if (form.valid) {
					open = false;
					toast.message("Reset password link sent", {
						description: "Check your email for the reset link."
					});
				}
			}
		}
	);
	const { form: formData, enhance } = form;
</script>

<Dialog.Root bind:open>
	<button
		type="button"
		class="cursor-pointer text-xs font-light text-foreground tracking-wider font-sans"
		tabindex="-1"
		onclick={() => (open = true)}
	>
		Forgot password?
	</button>
	<Dialog.Content class="`sm:max-w-106.25">
		<Dialog.Header>
			<Dialog.Title>Forgot Password?</Dialog.Title>
			<Dialog.Description class="font-sans"
				>Enter your email to reset your password.</Dialog.Description
			>
		</Dialog.Header>
		<form method="POST" action="?/forgotPassword" use:enhance class="mt-4 space-y-8">
			<Form.Field {form} name="email">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Email</Form.Label>
						<Input {...props} required bind:value={$formData.email} />
					{/snippet}
				</Form.Control>
			</Form.Field>
			<Dialog.Footer>
				<Dialog.Close type="button" class={[buttonVariants({ variant: "secondary" }), "w-24"]}>
					Cancel
				</Dialog.Close>
				<Button
					type="submit"
					disabled={loading}
					class={[buttonVariants({ variant: "outline" }), "px-4"]}
				>
					{#if loading}
						<Spinner />
					{:else}
						Send link
					{/if}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
