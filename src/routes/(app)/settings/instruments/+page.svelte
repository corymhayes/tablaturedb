<script lang="ts">
	import type { PageData } from "./$types";
	type Instrument = {
		id: string;
		name: string;
		isDefault: boolean;
	};

	import { untrack } from "svelte";

	import * as Field from "$lib/components/ui/field";
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Label } from "$lib/components/ui/label";
	import * as Popover from "$lib/components/ui/popover";

	import ManagementRow from "$lib/components/management-row.svelte";

	let { data }: { data: PageData } = $props();

	let instruments = $state<Instrument[]>(untrack(() => data.instruments));
	let editingInstrumentId = $state<string | null>(null);
	let editErrorInput = $state<string | null>(null);
	let addErrorInput = $state<string | null>(null);

	let clearFormError = () => {
		editErrorInput = null;
	};

	async function setDefaultInstrument(id: string) {
		const formData = new FormData();
		formData.set("id", id);

		const response = await fetch("?/setDefaultInstrument", {
			method: "POST",
			body: formData
		});

		if (response.ok) {
			instruments = instruments.map((instrument) => ({
				...instrument,
				isDefault: instrument.id === id
			}));
		}
	}

	async function deleteInstrument(id: string) {
		const formData = new FormData();
		formData.set("id", id);

		const response = await fetch("?/deleteInstrument", {
			method: "POST",
			body: formData
		});

		if (response.ok) {
			instruments = instruments.filter((instrument) => instrument.id !== id);
		}
	}
</script>

<section class="flex max-w-xl flex-col gap-4">
	<h2 class="font-mono text-md font-light uppercase tracking-widest mb-6">Manage Instruments</h2>

	<form method="POST" action="?/addInstrument">
		<Field.Field class="space-y-1.5 mt-6">
			<Label for="instrument">Instrument</Label>
			<div class="flex gap-2">
				<div class="w-full flex flex-col">
					<Input id="instrument" name="instrument" class="font-sans" />
					{#if addErrorInput}
						<span class="text-destructive-foreground font-sans text-xs font-medium">
							{addErrorInput}
						</span>
					{/if}
				</div>
				<Button type="submit" variant="outline">Add</Button>
			</div>
		</Field.Field>
	</form>

	<div class="w-full h-px bg-border"></div>
	{#each instruments as instrument (instrument.id)}
		<Popover.Root
			open={editingInstrumentId === instrument.id}
			onOpenChange={(open) => {
				editingInstrumentId = open ? instrument.id : null;
				clearFormError();
			}}
		>
			<ManagementRow
				name={instrument.name}
				isDefault={instrument.isDefault}
				disableReason="Set a different default to delete"
				onDelete={() => deleteInstrument(instrument.id)}
				setDefault={() => setDefaultInstrument(instrument.id)}
			>
				{#snippet editAction()}
					<Popover.Trigger
						class={buttonVariants({ variant: "ghost", size: "icon" })}
						aria-label={`Edit ${instrument.name}`}
					>
						<img src="/pencil-simple.svg" alt="" class="size-4" />
					</Popover.Trigger>
				{/snippet}
			</ManagementRow>

			<Popover.Content side="left" class="w-80 bg-background">
				{@render instrumentForm(instrument)}
			</Popover.Content>
		</Popover.Root>
	{/each}
</section>

{#snippet instrumentForm(instrument: Instrument)}
	{@const inputId = `instrument-${instrument.id}`}

	<form class="flex flex-col gap-4" method="POST" action="?/editInstrument">
		<input type="hidden" name="id" value={instrument.id} />
		<Field.Field class="space-y-1.5">
			<Label for={inputId}>Instrument</Label>
			<div>
				<Input id={inputId} name="instrument" value={instrument.name} class="font-sans" />
				{#if editErrorInput}
					<span class="text-destructive-foreground font-sans text-xs font-medium">
						{editErrorInput}
					</span>
				{/if}
			</div>
		</Field.Field>
		<Button type="submit" variant="outline" class="w-fit self-end">Save</Button>
	</form>
{/snippet}
