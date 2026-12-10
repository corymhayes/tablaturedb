<script lang="ts">
	import type { PageData } from "./$types";
	type Instrument = {
		id: string;
		name: string;
		isDefault: boolean;
	};

	type Tuning = {
		id: string;
		instrumentId: string | null;
		name: string;
		description: string;
		isDefault: boolean;
	};

	import { untrack } from "svelte";

	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Label } from "$lib/components/ui/label";
	import * as Field from "$lib/components/ui/field";
	import * as Popover from "$lib/components/ui/popover";
	import * as RadioGroup from "$lib/components/ui/radio-group";

	import ManagementRow from "$lib/components/management-row.svelte";

	let { data }: { data: PageData } = $props();

	let instruments = $derived<Instrument[]>(
		data.instruments.map((instrument) => ({
			id: instrument.id,
			name: instrument.name,
			isDefault: instrument.isDefault
		}))
	);

	let tunings = $state<Tuning[]>(
		untrack(() =>
			data.tunings.map((tuning) => ({
				id: tuning.id,
				instrumentId: tuning.instrumentId,
				name: tuning.name,
				description: tuning.notes ?? "",
				isDefault: tuning.isDefault
			}))
		)
	);

	let addPopoverOpen = $state(false);
	let editingTuningId = $state<string | null>(null);
	let errorInput = $state<string | null>(null);
	let selectedInstrument = $state(untrack(() => data.instruments[0]?.name ?? ""));
	let currentInstrument = $derived(
		instruments.find((instrument) => instrument.name === selectedInstrument)
	);
	let filteredTunings = $derived(
		tunings.filter((tuning) => tuning.instrumentId === currentInstrument?.id)
	);

	let clearFormError = () => {
		errorInput = null;
	};

	async function deleteTuning(id: string) {
		const formData = new FormData();
		formData.set("id", id);

		const response = await fetch("?/deleteTuning", {
			method: "POST",
			body: formData
		});

		if (response.ok) {
			tunings = tunings.filter((tuning) => tuning.id !== id);
		}
	}

	async function setDefaultTuning(id: string) {
		const formData = new FormData();
		formData.set("id", id);

		const response = await fetch("?/setDefaultTuning", {
			method: "POST",
			body: formData
		});

		if (response.ok) {
			const selected = tunings.find((tuning) => tuning.id === id);

			if (selected?.instrumentId) {
				tunings = tunings.map((tuning) =>
					tuning.instrumentId === selected.instrumentId
						? { ...tuning, isDefault: tuning.id === id }
						: tuning
				);
			}
		}
	}
</script>

<section class="flex max-w-xl flex-col gap-4">
	<h2 class="font-mono text-md font-light uppercase tracking-widest mb-6">Manage Tunings</h2>

	<div>
		<div class="flex justify-between items-end">
			<Popover.Root bind:open={addPopoverOpen} onOpenChange={clearFormError}>
				<Popover.Trigger class={buttonVariants({ variant: "outline" })}>
					<span class="font-light">Add</span>
				</Popover.Trigger>
				<Popover.Content align="start">
					{@render tuningForm()}
				</Popover.Content>
			</Popover.Root>

			<div class="flex flex-col">
				<h3 class="font-light uppercase tracking-widest text-xs mb-4">Instrument</h3>
				<RadioGroup.Root
					bind:value={selectedInstrument}
					onValueChange={() => {
						addPopoverOpen = false;
						editingTuningId = null;
						errorInput = null;
					}}
					class="flex items-center gap-2"
				>
					{#each instruments as instrument (instrument.id)}
						<Label
							class={[
								"cursor-pointer border pl-0 pr-3 gap-0 py-2 font-mono text-xs uppercase transition-colors",
								selectedInstrument === instrument.name
									? "border-primary bg-accent text-primary"
									: "border-border text-muted-foreground hover:text-foreground"
							]}
						>
							<RadioGroup.Item value={instrument.name} class="sr-only" />
							{instrument.name}
						</Label>
					{/each}
				</RadioGroup.Root>
			</div>
		</div>
	</div>

	<div class="w-full h-px bg-border my-6"></div>

	{#if selectedInstrument === ""}
		<p class="text-sm tracking-widest font-light">Select a instrument to view its tuning.</p>
	{:else}
		{#each filteredTunings as tuning (tuning.id)}
			<Popover.Root
				open={editingTuningId === tuning.id}
				onOpenChange={(open) => {
					editingTuningId = open ? tuning.id : null;
					clearFormError();
				}}
			>
				<ManagementRow
					name={tuning.name}
					description={tuning.description}
					isDefault={tuning.isDefault}
					disableReason="Default tuning cannot be deleted"
					onDelete={() => deleteTuning(tuning.id)}
					setDefault={() => setDefaultTuning(tuning.id)}
				>
					{#snippet editAction()}
						<Popover.Trigger
							class={buttonVariants({ variant: "ghost", size: "icon" })}
							aria-label={`Edit ${tuning.name}`}
						>
							<img src="/pencil-simple.svg" alt="" class="size-4" />
						</Popover.Trigger>
					{/snippet}
				</ManagementRow>

				<Popover.Content side="left" class="w-80 bg-background">
					{@render tuningForm(tuning)}
				</Popover.Content>
			</Popover.Root>
		{/each}
	{/if}
</section>

{#snippet tuningForm(tuning?: Tuning)}
	{@const nameId = tuning ? `tuning-${tuning.id}` : "new-tuning"}
	{@const notesId = tuning ? `notes-${tuning.id}` : "new-notes"}

	{#if tuning}
		<form method="POST" action="?/editTuning" class="flex flex-col gap-4">
			<input type="hidden" name="id" value={tuning.id} />
			<input type="hidden" name="instrumentId" value={tuning.instrumentId ?? ""} />

			<Field.Field class="space-y-1.5">
				<Label for={nameId}>Tuning</Label>
				<Input id={nameId} name="tuning" value={tuning.name} class="font-sans" />
			</Field.Field>

			<Field.Field class="space-y-1.5">
				<Label for={notesId}>Notes</Label>
				<Input id={notesId} name="notes" value={tuning.description} class="font-sans" />
			</Field.Field>

			<Button type="submit" variant="outline" class="w-fit self-end">Save</Button>
		</form>
	{:else}
		<form method="POST" action="?/addTuning" class="flex flex-col gap-4">
			<input type="hidden" name="instrumentId" value={currentInstrument?.id ?? ""} />

			<Field.Field class="space-y-1.5">
				<Label for={nameId}>Tuning</Label>
				<Input id={nameId} name="tuning" class="font-sans" />
			</Field.Field>

			<Field.Field class="space-y-1.5">
				<Label for={notesId}>Notes</Label>
				<Input id={notesId} name="notes" class="font-sans" />
			</Field.Field>

			<Button type="submit" variant="outline" class="w-fit self-end">Add</Button>
		</form>
	{/if}
{/snippet}
