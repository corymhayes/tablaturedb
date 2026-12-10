<script lang="ts">
	type ViewMode = "table" | "card";
	type SortField = "song" | "artist" | "instrument" | "tuning";
	type SortDirection = "asc" | "desc";

	import DataTable from "./data-table.svelte";
	import { demoColumns } from "./demo-columns";
	import tabs from "$lib/data/homepage-songs.json";
	import * as InputGroup from "$lib/components/ui/input-group";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import * as RadioGroup from "$lib/components/ui/radio-group";
	import { Label } from "$lib/components/ui/label";
	import DemoTabCard from "./demo-tab-card.svelte";

	let searchTerm = $state("");
	let sortField = $state<SortField>("artist");
	let thenSortField = $state<SortField>("song");
	let sortDirection = $state<SortDirection>("asc");
	let viewMode = $state<ViewMode>("table");

	const visibleTabs = $derived.by(() => {
		const query = searchTerm.trim().toLowerCase();

		const filtered = tabs.filter((tab) =>
			[tab.song, tab.artist, tab.instrument, tab.tuning].some((value) =>
				(value ?? "").toLowerCase().includes(query)
			)
		);

		const fields = [...new Set([sortField, thenSortField])];
		const direction = sortDirection === "asc" ? 1 : -1;

		return [...filtered].sort((a, b) => {
			for (const field of fields) {
				const aValue = a[field]?.trim() ?? "";
				const bValue = b[field]?.trim() ?? "";

				if (!aValue && bValue) return 1;
				if (aValue && !bValue) return -1;

				const result = aValue.localeCompare(bValue, undefined, {
					sensitivity: "base",
					numeric: true
				});

				if (result !== 0) return result * direction;
			}

			return a.id.localeCompare(b.id);
		});
	});
</script>

<svelte:head>
	<title>Try the Demo — TablatureDB</title>
	<meta
		name="description"
		content="Explore a sample TablatureDB collection without creating an account."
	/>
</svelte:head>

<div class="mx-auto flex w-full min-w-0 flex-1 flex-col gap-6 mt-8 mr-4 sm:mr-10 sm:mt-10 pb-6">
	<div class="flex items-end justify-between gap-2 sm:gap-0">
		<InputGroup.Root class="w-full max-w-sm mt-4">
			<InputGroup.Input
				type="search"
				placeholder="Search tabs"
				bind:value={searchTerm}
				class="text-sm mb-0 tracking-normal"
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
	<main class="mx-auto max-w-full">
		{#if viewMode === "table"}
			<section class="w-full min-w-0 overflow-x-auto">
				<DataTable data={visibleTabs} columns={demoColumns} filterText={searchTerm} />
			</section>
		{:else}
			<section
				class="grid w-full min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-2 2xl:grid-cols-3"
			>
				{#each visibleTabs as tab (tab.id)}
					<DemoTabCard {tab} />
				{:else}
					<p class="col-span-full py-8 text-center text-muted-foreground">
						No tabs match "{searchTerm}"
					</p>
				{/each}
			</section>
		{/if}
	</main>
</div>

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

<!-- bind:value={searchTerm} -->
