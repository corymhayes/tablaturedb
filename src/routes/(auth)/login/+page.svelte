<script lang="ts">
	import { untrack } from "svelte";
	import { resolve } from "$app/paths";
	import { superForm } from "sveltekit-superforms";
	import { zod4Client } from "sveltekit-superforms/adapters";
	import { toast } from "svelte-sonner";
	import * as Sentry from "@sentry/sveltekit";

	import * as Field from "$lib/components/ui/field";
	import * as Form from "$lib/components/ui/form";
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Spinner } from "$lib/components/ui/spinner";
	import { loginSchema } from "$lib/schema";
	import { authClient } from "$routes/auth-client.js";
	import ForgotPassword from "$lib/components/forgot-password.svelte";

	let { data } = $props();

	let loading = $state(false);

	const form = superForm(
		untrack(() => data.loginForm),
		{
			validators: zod4Client(loginSchema),
			onSubmit() {
				loading = true;
			},
			onResult() {
				loading = false;
			},
			onUpdated({ form }) {
				if (form.valid) {
					toast.success("Login successful");
				} else {
					toast.error(form.message);
				}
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
	<title>Log in — TablatureDB</title>
	<meta name="description" content="Log in to your TablatureDB account." />
</svelte:head>

<main class="min-h-dvh flex justify-center items-center">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_100%,rgba(243,111,33,0.38),transparent_72%)]"
	></div>

	<div class="w-full sm:max-w-7xl lg:grid lg:grid-cols-2">
		<!-- Left column: brand, login content, and the landing-page glow. -->
		<section class="relative isolate flex min-h-dvh flex-col lg:min-h-screen">
			<div class="relative z-10 flex items-center px-6 lg:px-10 lg:py-10 h-20">
				<a
					href={resolve("/")}
					class="whitespace-nowrap text-lg sm:text-2xl font-light tracking-wider focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
					aria-label="TablatureDB home"
				>
					TABLATURE<span class="text-primary">DB</span>
				</a>
			</div>

			<div
				class="relative z-10 flex flex-1 items-center justify-center px-6 sm:px-10 lg:px-14 lg:pb-14"
			>
				<div class="w-full max-w-sm">
					<p class="text-center mb-6 sm:mb-6">
						<span class="text-3xl uppercase tracking-widest text-white">Welcome back!<br /> </span>
						<span class="text-white/50 font-light text-sm tracking-wider"
							>Log in to view your tabs</span
						>
					</p>
					<form method="post" action="?/signin" class="flex flex-col gap-4" use:enhance>
						<Form.Field {form} name="email">
							<Form.Control>
								{#snippet children({ props })}
									<Form.Label class="uppercase font-light text-sm tracking-wider">Email</Form.Label>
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
										<ForgotPassword form={data.forgotPasswordForm} />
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

						<Form.Button
							disabled={loading}
							class={[buttonVariants({ variant: "outline" }), "mt-2"]}
						>
							{#if loading}
								<Spinner />
							{:else}
								Login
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
							class="uppercase flex items-center justify-center gap-2 tracking-widest text-foreground"
						>
							Don't have an account?
							<a
								href={resolve("/signup")}
								class="text-primary no-underline! hover:underline! cursor-pointer"
							>
								Sign up
							</a>
						</Field.Description>
					</Field.Set>
				</div>
			</div>
		</section>

		<!-- Right column: supporting landing-page message or the login form. -->
		<section class="items-center px-6 py-16 sm:px-10 lg:min-h-screen lg:px-20 hidden sm:flex">
			<h1 class="uppercase leading-tight tracking-widest sm:text-5xl lg:text-8xl">
				Less<br />
				searching.<br />
				<span class="text-primary">
					More<br />
					playing.
				</span>
			</h1>
		</section>
	</div>
</main>
