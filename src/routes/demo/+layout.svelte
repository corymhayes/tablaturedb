<script lang="ts">
	import { page } from "$app/state";

	import * as Avatar from "$lib/components/ui/avatar";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import * as Sidebar from "$lib/components/ui/sidebar";
	import { Button } from "$lib/components/ui/button";

	import SidebarNav from "./sidebar-nav.svelte";
	import AddTab from "./tabs/add-tab.svelte";

	let { children } = $props();

	const currentSection = $derived.by(() => {
		const path = page.url.pathname;

		if (path === "/demo/tabs") return "Tab library";
		if (path === "/demo/favorites") return "Favorites";
		if (path.startsWith("/demo/settings/")) return "Settings";
		return "";
	});

	let showAddDialog = $state(false);
</script>

<Sidebar.Provider>
	<Sidebar.Root class="p-4 sm:px-6 sm:py-0">
		<Sidebar.Content>
			<Sidebar.Header>
				<h1 class="font-mono text-2xl tracking-widest font-medium uppercase">
					Tablature<span class="text-primary">db</span>
				</h1>
				<div class="flex">
					<div class="size-4 border-l border-b"></div>
					<h4 class="block mt-1 pl-2 font-mono tracking-widest text-sm text-white/50 uppercase">
						{currentSection}<br />(demo)
					</h4>
				</div>
			</Sidebar.Header>

			<Button
				type="button"
				variant="outline"
				class="flex justify-start pl-4 my-6 text-xs tracking-wide font-light uppercase"
				onclick={() => {
					showAddDialog = true;
				}}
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
							<Avatar.Fallback class="bg-primary text-primary-foreground">
								<span>JT</span>
							</Avatar.Fallback>
						</Avatar.Root>

						<div class="flex flex-col text-xs items-start justify-start">
							<span class="uppercase tracking-widest">John Tab</span>
							<span class="font-sans text-xs text-muted-foreground">john@tablaturedb.com</span>
						</div>
					</div>
				</DropdownMenu.Trigger>
				<DropdownMenu.Content class="bg-[#0a0a0a] font-sans">
					<DropdownMenu.Item onSelect={() => (showAddDialog = true)}>Add tab</DropdownMenu.Item>
					<DropdownMenu.Separator />
					<DropdownMenu.Item>Log out</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</Sidebar.Footer>
	</Sidebar.Root>

	<main class="pt-2 flex w-full">
		<div class="mt-2 ml-4 sm:mt-4 sm:ml-4 size-0 sm:size-8">
			<Sidebar.Trigger />
		</div>

		{@render children()}
	</main>
</Sidebar.Provider>

<AddTab bind:showAddDialog />
