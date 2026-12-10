<script lang="ts">
	import { untrack } from "svelte";
	import { resolve } from "$app/paths";
	import { superForm } from "sveltekit-superforms";
	import { zod4Client } from "sveltekit-superforms/adapters";
	import { toast } from "svelte-sonner";

	import { resetPasswordSchema } from "$lib/schema";

	import * as Form from "$lib/components/ui/form";
	import { buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Spinner } from "$lib/components/ui/spinner";

	const { data } = $props();

	let loading = $state(false);

	const form = superForm(
		untrack(() => data.resetPasswordForm),
		{
			validators: zod4Client(resetPasswordSchema),
			onSubmit() {
				loading = true;
			},
			onResult() {
				loading = false;
			},
			onUpdated({ form }) {
				if (!form.valid) {
					toast.error(form.message);
				}
			}
		}
	);

	const { form: formData, enhance } = form;
</script>

<svelte:head>
	<title>Reset password - TablatureDB</title>
	<meta name="description" content="Choose a new password for your TablatureDB account." />
</svelte:head>

<main class="min-h-dvh bg-background flex justify-center items-center">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_100%,rgba(243,111,33,0.38),transparent_72%)]"
	></div>
	<section class="relative isolate flex min-h-dvh w-full max-w-7xl flex-col">
		<div class="relative z=10 flex h-20 items-center px-6">
			<a
				href={resolve("/")}
				class="whitespace-nowrap text-lg sm:text-2xl font-light tracking-wider focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
			>
				TABLATURE<span class="text-primary">DB</span>
			</a>
		</div>

		<div class="relative z-10 flex flex-1 items-center justify-center px-6">
			<div class="w-full max-w-sm">
				<p class="mb-8 text-center">
					<span class="text-2xl uppercase tracking-widest text-white"> Create a new password </span>
				</p>

				<form method="POST" class="space-y-4" use:enhance>
					<Form.Field {form} name="password">
						<Form.Control>
							{#snippet children({ props })}
								<Form.Label>Password</Form.Label>
								<Input {...props} type="password" required bind:value={$formData.password} />
							{/snippet}
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>

					<Form.Field {form} name="confirmPassword">
						<Form.Control>
							{#snippet children({ props })}
								<Form.Label>Confirm Password</Form.Label>
								<Input {...props} type="password" required bind:value={$formData.confirmPassword} />
							{/snippet}
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>

					<div class="w-full flex justify-end mt-6">
						<Form.Button
							disabled={loading}
							class={[buttonVariants({ variant: "outline" }), "flex justify-end "]}
						>
							{#if loading}
								<Spinner />
							{:else}
								Reset Password
							{/if}
						</Form.Button>
					</div>
				</form>
			</div>
		</div>
	</section>
</main>
