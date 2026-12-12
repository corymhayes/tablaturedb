<script lang="ts">
	import type { PageServerData } from "./$types";
	type ViewMode = "table" | "card";
	type SortField = "song" | "artist" | "instrument" | "tuning";
	type SortDirection = "asc" | "desc";

	import { onMount, setContext, untrack } from "svelte";
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import { resolve } from "$app/paths";

	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import * as InputGroup from "$lib/components/ui/input-group";
	import * as RadioGroup from "$lib/components/ui/radio-group/";
	import { Label } from "$lib/components/ui/label";

	import { columns } from "./columns.ts";
	import AddTab from "./add-tab.svelte";
	import DataTable from "./data-table.svelte";
	import TabCard from "./tab-card.svelte";
	import WelcomeGuide from "./welcome-guide.svelte";

	let { data }: { data: PageServerData } = $props();

	setContext(
		"form",
		untrack(() => data.updateTabForm)
	);
	setContext(
		"editTuning",
		untrack(() => data.editTuningForm)
	);
	setContext(
		"addTuning",
		untrack(() => data.addTuningForm)
	);
	setContext(
		"instruments",
		untrack(() => data.instruments)
	);

	let searchTerm = $state<string>("");
	let sortField = $state<SortField>("artist");
	let thenSortField = $state<SortField>("song");
	let sortDirection = $state<SortDirection>("asc");
	let viewMode = $state<ViewMode>("table");

	const visibleTabs = $derived.by(() => {
		const query = searchTerm.trim().toLowerCase();

		const filteredTabs = data.tabs.filter((tab) => {
			if (!query) return true;

			return [tab.song, tab.artist, tab.instrument, tab.tuning].some((value) =>
				(value ?? "").toLowerCase().includes(query)
			);
		});

		const direction = sortDirection === "asc" ? 1 : -1;
		const fields = [...new Set([sortField, thenSortField])];

		return [...filteredTabs].sort((a, b) => {
			for (const field of fields) {
				const aValue = a[field]?.trim() ?? "";
				const bValue = b[field]?.trim() ?? "";

				if (!aValue && bValue) return 1;
				if (aValue && !bValue) return -1;

				const comparison = aValue.localeCompare(bValue, undefined, {
					sensitivity: "base",
					numeric: true
				});

				if (comparison !== 0) return comparison * direction;
			}

			return a.id.localeCompare(b.id);
		});
	});

	let tuningsState = $state({ items: untrack(() => data.tunings) });
	$effect(() => {
		tuningsState.items = data.tunings;
	});
	setContext("tunings", tuningsState);

	let showAddDialog = $derived(
		page.url.pathname === "/tabs" && page.url.searchParams.get("add") === "1"
	);

	const closeAddDialog = async (refresh = false) => {
		await goto(resolve("/tabs"), {
			invalidateAll: refresh,
			replaceState: true,
			keepFocus: true,
			noScroll: true
		});
	};

	onMount(() => {
		viewMode = window.matchMedia("(max-width: 767px)").matches ? "card" : "table";
	});
</script>

<svelte:head>
	<title>Tab library - TablatureDB</title>
	<meta name="description" content="Your favorite tablature collection" />
</svelte:head>

<div class="mx-auto flex w-full min-w-0 flex-1 flex-col gap-6 mt-8 mr-4 sm:mr-10 sm:mt-10">
	<div class="flex items-end justify-between gap-2 sm:gap-0">
		<InputGroup.Root class="w-full max-w-sm mt-4">
			<InputGroup.Input
				type="search"
				placeholder="Search tabs"
				bind:value={searchTerm}
				class="text-sm mb-0 tracking-normal"
				data-shortcut-search
			/>
			<InputGroup.Addon>
				<img src="/magnifying-glass.svg" alt="" class="w-4" />
			</InputGroup.Addon>
		</InputGroup.Root>

		<div class="flex items-center gap-2">
			{@render filterMenu()}
			{@render viewModeMenu()}
		</div>
	</div>

	{#if viewMode === "table"}
		<section class="w-full min-w-0 overflow-x-auto">
			<DataTable
				data={visibleTabs}
				{columns}
				bind:filterText={searchTerm}
				emptyTitle="Tab library is empty"
				emptyIcon="./books.svg"
			/>
		</section>
	{:else}
		<section
			class="grid w-full min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-2 2xl:grid-cols-3"
		>
			{#each visibleTabs as tab (tab.id)}
				<TabCard {tab} />
			{:else}
				<div
					class="col-span-full flex mt-10 w-full min-h-64 flex-col items-center justify-center border border-dashed border-border text-center mb-10 mr-8 gap-4"
				>
					<img src="/books.svg" alt="" aria-hidden="true" class="size-8 opacity-50" />

					<h2 class="text-lg uppercase">Tab library is empty</h2>

					<p class="max-w-md text-sm font-light text-muted-foreground">
						Click <span class="text-primary">ADD A TAB</span> in the sidebar to get started
					</p>
				</div>
			{/each}
		</section>
	{/if}
</div>

<AddTab
	{showAddDialog}
	{closeAddDialog}
	form={data.form}
	tunings={data.tunings}
	instruments={data.instruments}
/>

<WelcomeGuide userId={data.user.id} onboardingCompleted={data.onboardingCompleted} />

{#snippet viewModeMenu()}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger class="cursor-pointer size-10 px-2 bg-input/30 border border-border">
			<img src="/squares-four.svg" alt="" />
		</DropdownMenu.Trigger>
		<DropdownMenu.Content class="bg-[#0a0a0a] min-w-45 p-3" align="end">
			<DropdownMenu.Group>
				<DropdownMenu.Label class="pl-0 pt-0 uppercase tracking-wider">View mode</DropdownMenu.Label
				>
				<DropdownMenu.Item class="group/view-item" onclick={() => (viewMode = "table")}>
					{#if viewMode === "table"}
						<img src="/table-hover.svg" alt="" />
					{:else}
						<img src="/table.svg" alt="" />
					{/if}

					<span class="font-sans" style={viewMode === "table" ? "color: var(--primary)" : ""}>
						Table
					</span>
				</DropdownMenu.Item>
				<DropdownMenu.Item class="group/view-item" onclick={() => (viewMode = "card")}>
					{#if viewMode === "card"}
						<img src="/cards-active.svg" alt="" />
					{:else}
						<img src="/cards.svg" alt="" />
					{/if}

					<span class="font-sans" style={viewMode === "card" ? "color: var(--primary)" : ""}>
						Cards
					</span>
				</DropdownMenu.Item>
			</DropdownMenu.Group>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

{#snippet filterMenu()}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger class="cursor-pointer size-10 px-2 bg-input/30 border border-border">
			<img src="/arrows-down-up.svg" alt="" />
		</DropdownMenu.Trigger>
		<DropdownMenu.Content class="bg-[#0a0a0a] min-w-45 p-4" align="end">
			<DropdownMenu.Group>
				<DropdownMenu.Label class="pl-0 pt-0 uppercase tracking-wider">Sort on</DropdownMenu.Label>
				<RadioGroup.Root bind:value={sortField} class="w-fit">
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="artist" id="artistFirst" />
						<Label
							for="artistFirst"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
						>
							Artist
						</Label>
					</div>
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="instrument" id="instrumentFirst" />
						<Label
							for="instrumentFirst"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
						>
							Instrument
						</Label>
					</div>
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="song" id="songFirst" />
						<Label
							for="songFirst"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
						>
							Song
						</Label>
					</div>
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="tuning" id="tuningFirst" />
						<Label
							for="tuningFirst"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
						>
							Tuning
						</Label>
					</div>
				</RadioGroup.Root>
			</DropdownMenu.Group>
			<DropdownMenu.Group>
				<DropdownMenu.Label class="pl-0 pt-0 mt-4 uppercase tracking-wider"
					>Then by</DropdownMenu.Label
				>
				<RadioGroup.Root bind:value={thenSortField} class="w-fit">
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="artist" id="artistThen" />
						<Label
							for="artistThen"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
							>Artist</Label
						>
					</div>
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="instrument" id="instrumentThen" />
						<Label
							for="instrumentThen"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
						>
							Instrument
						</Label>
					</div>
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="song" id="songThen" />
						<Label
							for="songThen"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
							>Song</Label
						>
					</div>
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="tuning" id="tuningThen" />
						<Label
							for="tuningThen"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
							>Tuning</Label
						>
					</div>
				</RadioGroup.Root>
			</DropdownMenu.Group>
			<DropdownMenu.Separator class="my-4" />
			<DropdownMenu.Group>
				<DropdownMenu.Label class="pl-0 pt-0 uppercase tracking-wider">Order by</DropdownMenu.Label>
				<RadioGroup.Root bind:value={sortDirection} class="grid grid-cols-2">
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="asc" id="asc" />
						<Label
							for="asc"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
						>
							Asc
						</Label>
					</div>
					<div class="flex items-center gap-2">
						<RadioGroup.Item value="desc" id="desc" />
						<Label
							for="desc"
							class="font-sans capitalize tracking-normal hover:text-primary cursor-pointer"
							>Desc</Label
						>
					</div>
				</RadioGroup.Root>
			</DropdownMenu.Group>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}
