<script lang="ts">
	import { goto, invalidateAll } from "$app/navigation";
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import { setContext, untrack, onMount } from "svelte";

	import * as Avatar from "$lib/components/ui/avatar";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import * as Sidebar from "$lib/components/ui/sidebar";
	import { Button } from "$lib/components/ui/button";

	import SidebarNav from "$lib/components/sidebar-nav.svelte";
	import LogOutAlert from "./log-out-alert.svelte";
	import AddTab from "./tabs/add-tab.svelte";

	let { data, children } = $props();

	setContext(
		"addTuning",
		untrack(() => data.addTuningForm)
	);

	let showAddDialog = $state(false);

	async function closeAddDialog(refresh = false) {
		showAddDialog = false;

		if (refresh) {
			await invalidateAll();
		}
	}

	const shortcutsStorageKey = $derived(`tablaturedb:shortcuts-enabled:${data.user.id}`);
	let shortcutsEnabled = $state(false);

	const initials = $derived(
		(data.user.name || data.user.email)
			.split(/\s+/)
			.map((part) => part[0])
			.join("")
			.slice(0, 2)
			.toUpperCase()
	);

	const currentSection = $derived.by(() => {
		const path = page.url.pathname;

		if (path === "/tabs") return "Tab library";
		if (path === "/favorites") return "Favorites";
		if (path === "/settings/account") return "Account";
		if (path.startsWith("/settings/")) return "Your setup";
		return "";
	});

	let showLogOutAlert = $state(false);
	const closeLogOutAlert = () => (showLogOutAlert = false);

	function handleKeyboardShortcuts(event: KeyboardEvent) {
		if (!shortcutsEnabled) return;

		if (event.metaKey || event.ctrlKey || event.altKey) return;

		const target = event.target;

		if (
			target instanceof HTMLElement &&
			target.closest(
				"input, textarea, select, [contenteditable='true'], [role='dialog'], [role='menu'], [role='menuitem']"
			)
		)
			return;

		if (document.querySelector("[role='dialog'], [role='menu']")) return;

		if (event.key === "/") {
			const search = document.querySelector<HTMLInputElement>("[data-shortcut-search]");
			if (!search) return;

			event.preventDefault();
			search.focus();
		} else if (event.key.toLowerCase() === "n") {
			event.preventDefault();
			showAddDialog = true;
		} else if (event.key.toLowerCase() === "f") {
			event.preventDefault();
			goto(resolve("/favorites"));
		} else if (event.key.toLowerCase() === "t") {
			event.preventDefault();
			goto(resolve("/tabs"));
		}
	}

	onMount(() => {
		shortcutsEnabled = localStorage.getItem(shortcutsStorageKey) !== "false";
	});
</script>

<svelte:window onkeydown={handleKeyboardShortcuts} />

<Sidebar.Provider>
	<Sidebar.Root class="p-4 sm:px-6 sm:py-0">
		<Sidebar.Content>
			<Sidebar.Header>
				<a href={resolve("/")} class="hover:cursor-pointer">
					<h1 class="font-mono text-2xl tracking-widest font-light uppercase">
						Tablature<span class="text-primary">db</span>
					</h1>
					<div class="flex">
						<div class="size-4 border-l border-b"></div>
						<h4 class="block mt-1 pl-2 font-mono tracking-widest text-sm text-white/50 uppercase">
							{currentSection}
						</h4>
					</div>
				</a>
			</Sidebar.Header>

			<Button
				type="button"
				variant="outline"
				class="flex justify-start pl-4 my-6 text-xs tracking-wide font-light uppercase"
				onclick={() => (showAddDialog = true)}
			>
				<img src="/plus.svg" alt="add a tab" /> Add a tab
			</Button>

			<div class="w-full h-px bg-border mb-6"></div>

			<SidebarNav />
		</Sidebar.Content>
		<Sidebar.Footer>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger class="cursor-pointer">
					<div class="flex gap-3">
						<Avatar.Root>
							<Avatar.Image src={data.user?.image} alt="User avatar" />
							<Avatar.Fallback class="bg-primary text-primary-foreground">
								<span>{initials}</span>
							</Avatar.Fallback>
						</Avatar.Root>

						<div class="flex flex-col text-xs items-start justify-start">
							<span class="uppercase tracking-wider">{data.user.name}</span>
							<span class="font-sans text-xs text-muted-foreground">{data.user.email}</span>
						</div>
					</div>
				</DropdownMenu.Trigger>
				<DropdownMenu.Content class="bg-[#0a0a0a] font-sans">
					<DropdownMenu.Sub>
						<DropdownMenu.SubTrigger
							class="min-h-10 rounded-none hover:bg-transparent hover:text-primary focus:border-l focus:border-primary focus:bg-transparent focus:text-primary data-open:bg-transparent data-open:text-primary"
							>Keyboard shortcuts</DropdownMenu.SubTrigger
						>
						<DropdownMenu.Portal>
							<DropdownMenu.SubContent class="z-50 min-w-42 bg-[#0a0a0a] font-sans ml-3">
								<DropdownMenu.Item disabled class="justify-between data-disabled:opacity-100">
									Focus search
									<DropdownMenu.Shortcut>/</DropdownMenu.Shortcut>
								</DropdownMenu.Item>
								<DropdownMenu.Item disabled class="justify-between data-disabled:opacity-100">
									Add a tab
									<DropdownMenu.Shortcut>N</DropdownMenu.Shortcut>
								</DropdownMenu.Item>
								<DropdownMenu.Item disabled class="justify-between data-disabled:opacity-100">
									Open tab library
									<DropdownMenu.Shortcut>T</DropdownMenu.Shortcut>
								</DropdownMenu.Item>
								<DropdownMenu.Item disabled class="justify-between data-disabled:opacity-100">
									Open favorites
									<DropdownMenu.Shortcut>F</DropdownMenu.Shortcut>
								</DropdownMenu.Item>
								<DropdownMenu.Separator />

								<DropdownMenu.CheckboxItem
									checked={shortcutsEnabled}
									onCheckedChange={(checked) => {
										shortcutsEnabled = checked;
										localStorage.setItem(shortcutsStorageKey, String(checked));
									}}
									class={[
										"min-h-10 rounded-none border-l border-transparent font-sans text-xs",
										"focus:border-l focus:border-primary focus:bg-transparent focus:text-primary focus:**:text-primary",
										shortcutsEnabled ? "text-primary" : "text-foreground"
									]}
								>
									Enable keyboard shortcuts
								</DropdownMenu.CheckboxItem>
							</DropdownMenu.SubContent>
						</DropdownMenu.Portal>
					</DropdownMenu.Sub>
					<DropdownMenu.Item onSelect={() => goto(resolve("/settings/account"))}>
						Account
					</DropdownMenu.Item>
					<DropdownMenu.Separator />
					<DropdownMenu.Item onSelect={() => (showLogOutAlert = true)}>Log out</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>

			<form id="sign-out-form" method="POST" action="/tabs?/signOut" class="hidden">
				<button type="submit">Log out</button>
			</form>
		</Sidebar.Footer>
	</Sidebar.Root>

	<main class="pt-2 flex w-full">
		<div class="mt-2 ml-4 sm:mt-4 sm:ml-4 size-0 sm:size-8">
			<Sidebar.Trigger />
		</div>

		{@render children()}
	</main>
</Sidebar.Provider>

<AddTab
	{showAddDialog}
	{closeAddDialog}
	form={data.addTabForm}
	tunings={data.tunings}
	instruments={data.instruments}
/>
<LogOutAlert {showLogOutAlert} {closeLogOutAlert} />
