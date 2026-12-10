<script lang="ts">
	import { resolve } from "$app/paths";
	import { untrack } from "svelte";
	import { superForm } from "sveltekit-superforms";
	import { zod4Client } from "sveltekit-superforms/adapters";
	import { toast } from "svelte-sonner";
	import * as Sentry from "@sentry/sveltekit";

	import { authClient } from "$routes/auth-client.js";

	import { signupSchema } from "$lib/schema";

	import * as Field from "$lib/components/ui/field";
	import * as Form from "$lib/components/ui/form";
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Spinner } from "$lib/components/ui/spinner";

	let { data } = $props();

	let loading = $state(false);
	let signupComplete = $state(false);
	let signupEmail = $state("");

	const form = superForm(
		untrack(() => data.signupForm),
		{
			validators: zod4Client(signupSchema),
			onSubmit() {
				loading = true;
			},
			onResult() {
				loading = false;
			},
			onUpdated({ form }) {
				if (!form.message) return;

				if (form.valid && form.message === "Verification email sent") {
					signupEmail = form.data.email;
					signupComplete = true;
					return;
				}

				toast.error(form.message);
			}
		}
	);
	const { form: formData, enhance } = form;

	const googleLogin = async () => {
		loading = true;
		toast.info("Continuing with Google...");
		const data = await authClient.signIn.social({
			provider: "google"
		});

		if (data.error) {
			Sentry.captureException(data.error);
			toast.error(data.error.message ?? "Failed to redirect");
			loading = false;
		}
	};

	const githubLogin = async () => {
		loading = true;
		toast.info("Continuing with GitHub...");
		const data = await authClient.signIn.social({
			provider: "github"
		});

		if (data.error) {
			Sentry.captureException(data.error);
			toast.error(data.error.message ?? "Failed to redirect");
			loading = false;
		}
	};
</script>

<svelte:head>
	<title>Signup — TablatureDB</title>
	<meta name="description" content="Log in to your TablatureDB account." />
</svelte:head>

<main class="min-h-dvh bg-[#0a0a0a] flex justify-center items-center">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_0%,rgba(243,111,33,0.38),transparent_72%)]"
	></div>
	<div class="sm:max-w-7xl lg:grid lg:grid-cols-2">
		<!-- Left column: brand, login content, and the landing-page glow. -->
		<section class="relative isolate flex min-h-dvh flex-col lg:min-h-screen">
			<div class="relative z-10 flex items-center px-6 lg:px-10 lg:py-10 h-20">
				<a
					href={resolve("/")}
					class="whitespace-nowrap text-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:text-2xl"
					aria-label="TablatureDB home"
				>
					TABLATURE<span class="text-primary">DB</span>
				</a>
			</div>
			<!-- Keep the auth form/content in this area. -->
			<div
				class="relative z-10 flex flex-1 items-center justify-center px-6 sm:px-10 lg:px-14 lg:pb-14"
			>
				<div class="w-full max-w-sm">
					{#if signupComplete}
						<div role="status" class="space-y-4 text-center">
							<!-- <h2 class="text-2xl uppercase tracking-widest">Check your email</h2>
							<div class="bg-border h-px w-full"></div> -->

							<div class="w-full mb-8">
								<h1 class="text-2xl uppercase tracking-widest text-foreground">Check your email</h1>
								<div class="bg-primary/50 h-px w-full mt-4"></div>
							</div>

							<div>
								<p class="font-sans text-foreground text-sm">A verification link was sent to:</p>

								<p class="tracking-wider text-sm text-primary my-2">
									{signupEmail}
								</p>

								<p class="font-sans text-foreground text-sm">
									Open the link to verify your email. You'll then be signed in and taken to your tab
									library.
								</p>
							</div>
						</div>
					{:else}
						<p class="text-center mb-8 sm:mb-6">
							<span class="text-2xl sm:text-3xl uppercase tracking-widest text-white">
								Create an account
							</span>
						</p>
						<form method="post" action="?/signup" class="flex flex-col gap-4" use:enhance>
							<div class="flex flex-row justify-between gap-4">
								<Form.Field {form} name="firstName" class="w-full">
									<Form.Control>
										{#snippet children({ props })}
											<Form.Label class="uppercase font-light text-sm tracking-wider"
												>First name</Form.Label
											>
											<Input
												type="text"
												{...props}
												required
												placeholder="John"
												bind:value={$formData.firstName}
												class="bg-background! w-full focus:border-primary! h-10 "
											/>
										{/snippet}
									</Form.Control>
									<Form.FieldErrors />
								</Form.Field>
								<Form.Field {form} name="lastName" class="w-full">
									<Form.Control>
										{#snippet children({ props })}
											<Form.Label class="uppercase font-light text-sm tracking-wider"
												>Last name</Form.Label
											>
											<Input
												type="text"
												{...props}
												placeholder="Tab"
												bind:value={$formData.lastName}
												class="bg-background! focus:border-primary! h-10"
											/>
										{/snippet}
									</Form.Control>
									<Form.FieldErrors />
								</Form.Field>
							</div>
							<Form.Field {form} name="email">
								<Form.Control>
									{#snippet children({ props })}
										<Form.Label class="uppercase font-light text-sm tracking-wider"
											>Email</Form.Label
										>
										<Input
											{...props}
											required
											bind:value={$formData.email}
											class="bg-background! w-full focus:border-primary! h-10"
										/>
									{/snippet}
								</Form.Control>
								<Form.FieldErrors />
							</Form.Field>

							<Form.Field {form} name="password">
								<Form.Control>
									{#snippet children({ props })}
										<div class="flex justify-between">
											<Form.Label class="uppercase font-light text-sm tracking-wider"
												>Password</Form.Label
											>
											<p class="text-xs font-light text-white/50">Must be at least 8 characters</p>
										</div>
										<Input
											type="password"
											{...props}
											required
											bind:value={$formData.password}
											class="bg-background! w-full focus:border-primary! h-10"
										/>
									{/snippet}
								</Form.Control>
								<Form.FieldErrors />
							</Form.Field>
							<Form.Field {form} name="confirmPassword">
								<Form.Control>
									{#snippet children({ props })}
										<Form.Label class="uppercase font-light text-sm tracking-wider"
											>Confirm Password</Form.Label
										>
										<Input
											type="password"
											{...props}
											required
											bind:value={$formData.confirmPassword}
											class="bg-background! w-full focus:border-primary! h-10"
										/>
									{/snippet}
								</Form.Control>
								<Form.FieldErrors />
							</Form.Field>

							<Form.Button
								disabled={loading}
								class={[buttonVariants({ variant: "outline" }), "mt-2"]}
							>
								{#if loading}
									<Spinner />
								{:else}
									Create account
								{/if}
							</Form.Button>
						</form>
						<Field.Set>
							<Field.Group class="flex flex-row gap-4 mt-6 mb-3">
								<Field.Field>
									<Button
										variant="outline"
										class="group h-11"
										onclick={githubLogin}
										disabled={loading}
									>
										<img
											src="github.svg"
											alt="Github icon"
											class="mr-1 size-3.5 transition-[filter] group-hover:brightness-0 group-hover:invert"
										/>
									</Button>
								</Field.Field>
								<Field.Field>
									<Button
										variant="outline"
										class="group h-11"
										onclick={googleLogin}
										disabled={loading}
									>
										<img
											src="google.svg"
											alt="Google icon"
											class="mr-1 size-3.5 transition-[filter] group-hover:brightness-0 group-hover:invert"
										/>
									</Button>
								</Field.Field>
							</Field.Group>

							<Field.Description
								class="uppercase flex items-center justify-center gap-2 tracking-wider text-foreground"
							>
								Already have an account?
								<a
									href={resolve("/login")}
									class="text-primary no-underline! hover:underline! cursor-pointer">Log in</a
								>
							</Field.Description>
						</Field.Set>
					{/if}
				</div>
			</div>
		</section>

		<!-- Right column: supporting landing-page message or the login form. -->
		<section class="items-center px-6 py-16 sm:px-10 lg:min-h-screen lg:px-20 hidden sm:flex">
			<h1 class="uppercase leading-tight tracking-widest sm:text-5xl lg:text-8xl">
				Ready<br />
				to<br />
				build<br />
				your<br />
				<span class="text-primary">tab<br />library? </span>
			</h1>
		</section>
	</div>
</main>

<!-- <p class="max-w-sm text-sm leading-6 text-[#a3a3a3]">
					Save your favorite tabs, keep them organized, and get back to playing.
				</p> -->
