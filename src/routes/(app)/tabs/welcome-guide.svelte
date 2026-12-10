<script lang="ts">
	import { onMount } from "svelte";
	import { goto } from "$app/navigation";
	import { resolve } from "$app/paths";

	import * as Dialog from "$lib/components/ui/dialog";
	import { Button, buttonVariants } from "$lib/components/ui/button";

	let { userId, hasTabs }: { userId: string; hasTabs: boolean } = $props();

	let open = $state(true);
	const welcomeKey = `tablaturedb:intro-seen:${userId}`;

	function dismiss() {
		localStorage.setItem(welcomeKey, "true");
		open = false;
	}

	function startAddingTab() {
		dismiss();
		void goto(resolve("/tabs?add=1"), {
			replaceState: true,
			keepFocus: true,
			noScroll: true
		});
	}

	onMount(() => {
		if (!hasTabs && localStorage.getItem(welcomeKey) !== "true") {
			open = true;
		}
	});
</script>

<Dialog.Root
	{open}
	onOpenChange={(nextOpen) => {
		if (!nextOpen) dismiss();
	}}
>
	<Dialog.Content class="w-[calc(100vw-2rem)] sm:max-w-lg bg-background border border-border">
		<Dialog.Header>
			<Dialog.Title class="uppercase tracking-wider">Welcome to your library</Dialog.Title>
			<Dialog.Description class="font-sans">
				Your Guitar and Standard tuning are ready to use
			</Dialog.Description>
		</Dialog.Header>

		<div class="space-y-3 text-sm">
			<p>Add tabs from the sidebar to build your library.</p>
			<p>Manage instruments and tunings in Settings</p>
			<p>Use the heart to save tabs to Favorites</p>
		</div>

		<Dialog.Footer class="flex flex-col-reverse gap-3 sm:flex-row">
			<Dialog.Close class={buttonVariants({ variant: "secondary" })}>Got it</Dialog.Close>

			<Button variant="outline" onclick={startAddingTab}>Add your first tab</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
