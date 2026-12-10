<script lang="ts">
	import { goto } from "$app/navigation";
	import { resolve } from "$app/paths";
	import { page } from "$app/state";

	import * as Avatar from "$lib/components/ui/avatar";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import * as Sidebar from "$lib/components/ui/sidebar";
	import { Button } from "$lib/components/ui/button";

	import SidebarNav from "$lib/components/sidebar-nav.svelte";
	import LogOutAlert from "./log-out-alert.svelte";

	let { data, children } = $props();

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
		if (path.startsWith("/settings/")) return "Settings";
		return "";
	});

	let showLogOutAlert = $state(false);
	const closeLogOutAlert = () => (showLogOutAlert = false);
</script>

<Sidebar.Provider>
	<Sidebar.Root class="p-4 sm:px-6 sm:py-0">
		<Sidebar.Content>
			<Sidebar.Header>
				<h1 class="font-mono text-2xl tracking-widest font-light uppercase">
					Tablature<span class="text-primary">db</span>
				</h1>
				<div class="flex">
					<div class="size-4 border-l border-b"></div>
					<h4 class="block mt-1 pl-2 font-mono tracking-widest text-sm text-white/50 uppercase">
						{currentSection}
					</h4>
				</div>
			</Sidebar.Header>

			<Button
				type="button"
				variant="outline"
				class="flex justify-start pl-4 my-6 text-xs tracking-wide font-light uppercase"
				onclick={() => {
					goto(resolve("/tabs?add=1"));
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
					<DropdownMenu.Item onSelect={() => goto(resolve("/tabs?add=1"))}>
						Add tab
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

<LogOutAlert {showLogOutAlert} {closeLogOutAlert} />
