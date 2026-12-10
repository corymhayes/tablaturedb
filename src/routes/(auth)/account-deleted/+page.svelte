<script lang="ts">
	import { resolve } from "$app/paths";
	import { buttonVariants } from "$lib/components/ui/button";
</script>

<svelte:head>
	<title>Account deleted - TablatureDB</title>
	<meta name="description" content="Your TablatureDB account has been deleted" />
</svelte:head>

<main class="min-h-dvh bg-background flex justify-center items-center">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_0%,rgba(243,111,33,0.38),transparent_72%)]"
	></div>
	<section class="relative isolate flex min-h-dvh w-full max-w-7xl flex-col">
		<div class="relative z-10 flex h-20 items-center px-6">
			<a
				href={resolve("/")}
				class="whitespace-nowrap text-lg sm:text-2xl font-light tracking-wider focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
			>
				TABLATURE<span class="text-primary">DB</span>
			</a>
		</div>

		<div class="relative z-10 flex flex-1 items-center justify-center">
			<div class="w-full max-w-sm text-center p-6 flex flex-col gap-10 items-center">
				<div class="w-full">
					<h1 class="text-2xl uppercase tracking-widest text-foreground">Account deleted</h1>
					<div class="bg-primary/50 h-px w-full mt-4"></div>
				</div>
				<p class="font-sans text-sm text-foreground mb-2">
					Your TablatureDB account and all the data associated with it have been deleted.
				</p>
				<a href={resolve("/")} class={[buttonVariants({ variant: "outline" }), "w-fit"]}>
					Return to homepage
				</a>
			</div>
		</div>
	</section>
</main>
