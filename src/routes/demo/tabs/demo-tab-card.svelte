<script lang="ts">
	import type { Tab } from "../../(app)/tabs/columns";

	import { Select as BitsSelect } from "bits-ui";

	import * as Select from "$lib/components/ui/select";
	import { Button } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import DeleteTab from "./delete-tab.svelte";

	let { tab }: { tab: Tab } = $props();

	let editing = $state(false);
	let instrument = $state("");
	let tuning = $state("");
	let deleteOpen = $state(false);

	let instruments = [
		{ id: "1", name: "Guitar" },
		{ id: "2", name: "Bass" }
	];
	let tunings = [
		{ id: "1", name: "Standard" },
		{ id: "2", name: "Drop D" },
		{ id: "3", name: "Whole Step Down" }
	];

	function setInstrument(value: string) {
		instrument = value;
	}

	function setTuning(value: string) {
		tuning = value;
	}
</script>

<div class="flex w-full sm:min-w-sm flex-col border border-border">
	<div class="p-4 border-b border-border flex justify-between min-w-0 items-center gap-3 sm:gap-1">
		<div class="flex gap-2 min-w-0 flex-1 items-center">
			{#if editing}
				<Input type="text" class="border-0 border-b border-border m-0 h-6 flex-1 w-full min-w-0" />
			{:else}
				<h2 class="font-sans text-sm font-medium truncate min-w-0 flex-1">{tab.song}</h2>
			{/if}
		</div>

		<div class="ml-auto flex shrink-0 items-center gap-3">
			{#if editing}
				<Button type="submit" size="icon" variant="ghost" aria-label="Save changes">
					<img src="/check.svg" alt="" />
				</Button>

				<Button
					type="button"
					size="icon"
					variant="ghost"
					aria-label="Cancel editing"
					onclick={() => (editing = false)}
				>
					<img src="/x.svg" alt="" />
				</Button>
			{:else}
				{#if tab.link !== null}
					<Button size="icon" variant="ghost">
						<img src="/link-simple.svg" alt="" />
					</Button>
				{/if}

				<Button size="icon" variant="ghost">
					<!-- <Button size="icon" variant="ghost" onclick={() => startEditing()}> -->
					<img src="/pencil-simple.svg" alt="" />
				</Button>

				<Button
					type="button"
					size="icon"
					variant="ghost"
					aria-label={`Delete ${tab.song}`}
					onclick={() => (deleteOpen = true)}
				>
					<img src="/trash-simple.svg" alt="" />
				</Button>
			{/if}
		</div>
	</div>

	<div class="ml-4">
		<div class="grid grid-cols-[125px_minmax(0,1fr)] items-center py-4 border-b border-border">
			<div class="uppercase text-xs text-muted-foreground tracking-wider">artist</div>
			{#if editing}
				<Input
					type="text"
					class="font-sans text-sm border-0 border-b border-border m-0 h-6 py-0!"
				/>
			{:else}
				<div class="font-sans text-sm">{tab.artist}</div>
			{/if}
		</div>

		<div class="grid grid-cols-[125px_minmax(0,1fr)] items-center py-4 border-b border-border">
			<div class="uppercase text-xs text-muted-foreground tracking-wider">instrument</div>
			{#if editing}
				{@render cardSelect(
					`instrument-${tab.id}`,
					instruments,
					instrument,
					setInstrument,
					undefined
				)}
			{:else}
				<div class="font-sans text-sm">
					{tab.instrument}
				</div>
			{/if}
		</div>
		<div
			class="grid grid-cols-[125px_minmax(0,1fr)] items-center py-4"
			style={editing ? "border-bottom: 1px solid var(--border)" : "border-size: 0"}
		>
			<div class="uppercase text-xs text-muted-foreground tracking-wider">tuning</div>
			{#if editing}
				{@render cardSelect(`tuning-${tab.id}`, tunings, tuning, setTuning, "tuning")}
			{:else}
				<div class="font-sans text-sm">{tab.tuning}</div>
			{/if}
		</div>
		{#if editing}
			<div class="grid grid-cols-[125px_minmax(0,1fr)] items-center py-4">
				<div class="uppercase text-xs text-muted-foreground tracking-wider">link</div>

				<Input required class="bg-background! focus:border-primary! h-10" />
			</div>
		{/if}
	</div>

	<DeleteTab song={tab.song} bind:open={deleteOpen} />
</div>

{#snippet cardSelect(
	id: string,
	options: { id: string; name: string }[],
	selectedValue: string,
	onValueChange: (value: string) => void,
	name: string | undefined
)}
	{@const selectedLabel = options.find((item) => item.id === selectedValue)?.name ?? ""}

	<div class="min-w-0 flex-1">
		<Select.Root type="single" {name} value={selectedValue} {onValueChange}>
			<Select.Trigger
				{id}
				class="font-sans text-sm border-0 border-b border-border m-0 py-0! w-full hover:bg-transparent! focus:border focus:border-primary"
			>
				<BitsSelect.Value class="truncate font-sans">{selectedLabel}</BitsSelect.Value>
			</Select.Trigger>
			<Select.Content class="bg-[#0a0a0a]">
				{#each options as option (option.id)}
					<Select.Item value={option.id} class="truncate">
						{option.name}
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	</div>
{/snippet}
