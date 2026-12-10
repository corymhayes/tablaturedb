<script lang="ts">
	import { getContext } from "svelte";
	import { toast } from "svelte-sonner";

	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Label } from "$lib/components/ui/label";
	import * as Field from "$lib/components/ui/field";
	import * as Popover from "$lib/components/ui/popover";
	import * as RadioGroup from "$lib/components/ui/radio-group";
	import ManagementRow from "$lib/components/management-row.svelte";
	import {
		DEMO_SETTINGS_CONTEXT,
		type DemoSettingsState
	} from "$lib/types/demo-settings";

	const demoSettings = getContext<DemoSettingsState>(DEMO_SETTINGS_CONTEXT);

	let addPopoverOpen = $state(false);
	let editingTuningId = $state<string | null>(null);
	let selectedInstrumentId = $state(
		demoSettings.instruments.find((instrument) => instrument.isDefault)?.id ??
			demoSettings.instruments[0]?.id ??
			""
	);
	let newTuningName = $state("");
	let newTuningNotes = $state("");
	let editingTuningName = $state("");
	let editingTuningNotes = $state("");
	let addError = $state("");
	let editError = $state("");

	const selectedInstrument = $derived(
		demoSettings.instruments.find((instrument) => instrument.id === selectedInstrumentId)
	);
	const filteredTunings = $derived(
		demoSettings.tunings.filter((tuning) => tuning.instrumentId === selectedInstrumentId)
	);

	function changeInstrument(id: string) {
		selectedInstrumentId = id;
		addPopoverOpen = false;
		editingTuningId = null;
		addError = "";
		editError = "";
	}

	function addTuning() {
		const name = newTuningName.trim();
		const notes = newTuningNotes.trim();

		if (!selectedInstrument || !name) return;
		if (
			filteredTunings.some((tuning) => tuning.name.toLowerCase() === name.toLowerCase())
		) {
			addError = `${name} already exists for ${selectedInstrument.name}`;
			return;
		}

		demoSettings.tunings.push({
			id: crypto.randomUUID(),
			instrumentId: selectedInstrument.id,
			name,
			notes,
			isDefault: false
		});
		newTuningName = "";
		newTuningNotes = "";
		addError = "";
		addPopoverOpen = false;
		toast.success("Tuning added to the demo.");
	}

	function beginEditing(id: string, name: string, notes: string) {
		editingTuningId = id;
		editingTuningName = name;
		editingTuningNotes = notes;
		editError = "";
	}

	function saveTuning(id: string) {
		const name = editingTuningName.trim();
		const notes = editingTuningNotes.trim();
		if (!name) return;
		if (
			filteredTunings.some(
				(tuning) => tuning.id !== id && tuning.name.toLowerCase() === name.toLowerCase()
			)
		) {
			editError = `${name} already exists for ${selectedInstrument?.name ?? "this instrument"}`;
			return;
		}

		demoSettings.tunings = demoSettings.tunings.map((tuning) =>
			tuning.id === id ? { ...tuning, name, notes } : tuning
		);
		editingTuningId = null;
		toast.success("Tuning updated in the demo.");
	}

	function setDefaultTuning(id: string) {
		demoSettings.tunings = demoSettings.tunings.map((tuning) =>
			tuning.instrumentId === selectedInstrumentId
				? { ...tuning, isDefault: tuning.id === id }
				: tuning
		);
		toast.success("Default tuning changed in the demo.");
	}

	function deleteTuning(id: string) {
		demoSettings.tunings = demoSettings.tunings.filter((tuning) => tuning.id !== id);
		toast.success("Tuning removed from the demo.");
	}
</script>

<section class="flex max-w-xl flex-col gap-4">
	<h2 class="font-mono text-md font-light uppercase tracking-widest mb-6">Manage Tunings</h2>

	<div class="flex flex-wrap items-end justify-between gap-6">
		<Popover.Root bind:open={addPopoverOpen}>
			<Popover.Trigger class={buttonVariants({ variant: "outline" })}>
				<span class="font-light">Add</span>
			</Popover.Trigger>
			<Popover.Content align="start" class="w-80 bg-background">
				<div class="flex flex-col gap-4">
					<Field.Field class="space-y-1.5">
						<Label for="demo-new-tuning">Tuning</Label>
						<Input
							id="demo-new-tuning"
							class="font-sans"
							bind:value={newTuningName}
							oninput={() => (addError = "")}
							required
						/>
					</Field.Field>
					<Field.Field class="space-y-1.5">
						<Label for="demo-new-notes">Notes</Label>
						<Input
							id="demo-new-notes"
							class="font-sans"
							bind:value={newTuningNotes}
						/>
					</Field.Field>
					{#if addError}
						<p class="text-destructive-foreground font-sans text-xs font-medium">{addError}</p>
					{/if}
					<Button type="button" variant="outline" class="w-fit self-end" onclick={addTuning}>
						Add
					</Button>
				</div>
			</Popover.Content>
		</Popover.Root>

		<div class="flex flex-col">
			<h3 class="font-light uppercase tracking-widest text-xs mb-4">Instrument</h3>
			<RadioGroup.Root
				value={selectedInstrumentId}
				onValueChange={changeInstrument}
				class="flex items-center gap-2"
			>
				{#each demoSettings.instruments as instrument (instrument.id)}
					<Label
						class={[
							"cursor-pointer border pl-0 pr-3 gap-0 py-2 font-mono text-xs uppercase transition-colors",
							selectedInstrumentId === instrument.id
								? "border-primary bg-accent text-primary"
								: "border-border text-muted-foreground hover:text-foreground"
						]}
					>
						<RadioGroup.Item value={instrument.id} class="sr-only" />
						{instrument.name}
					</Label>
				{/each}
			</RadioGroup.Root>
		</div>
	</div>

	<div class="w-full h-px bg-border my-6"></div>

	{#if !selectedInstrument}
		<p class="text-sm tracking-widest font-light">Add an instrument to manage its tunings.</p>
	{:else if filteredTunings.length === 0}
		<p class="text-sm tracking-widest font-light">
			No tunings for {selectedInstrument.name} yet. Add one to get started.
		</p>
	{:else}
		{#each filteredTunings as tuning (tuning.id)}
			<Popover.Root
				open={editingTuningId === tuning.id}
				onOpenChange={(open) => {
					if (!open && editingTuningId === tuning.id) editingTuningId = null;
				}}
			>
				<ManagementRow
					name={tuning.name}
					description={tuning.notes}
					isDefault={tuning.isDefault}
					disableReason="Default tuning cannot be deleted"
					onDelete={() => deleteTuning(tuning.id)}
					setDefault={() => setDefaultTuning(tuning.id)}
				>
					{#snippet editAction()}
						<Popover.Trigger
							class={buttonVariants({ variant: "ghost", size: "icon" })}
							aria-label={`Edit ${tuning.name}`}
							onclick={() => beginEditing(tuning.id, tuning.name, tuning.notes)}
						>
							<img src="/pencil-simple.svg" alt="" class="size-4" />
						</Popover.Trigger>
					{/snippet}
				</ManagementRow>

				<Popover.Content side="left" class="w-80 bg-background">
					<div class="flex flex-col gap-4">
						<Field.Field class="space-y-1.5">
							<Label for={`demo-tuning-${tuning.id}`}>Tuning</Label>
							<Input
								id={`demo-tuning-${tuning.id}`}
								class="font-sans"
								bind:value={editingTuningName}
								oninput={() => (editError = "")}
								required
							/>
						</Field.Field>
						<Field.Field class="space-y-1.5">
							<Label for={`demo-notes-${tuning.id}`}>Notes</Label>
							<Input
								id={`demo-notes-${tuning.id}`}
								class="font-sans"
								bind:value={editingTuningNotes}
							/>
						</Field.Field>
						{#if editError}
							<p class="text-destructive-foreground font-sans text-xs font-medium">{editError}</p>
						{/if}
						<Button
							type="button"
							variant="outline"
							class="w-fit self-end"
							onclick={() => saveTuning(tuning.id)}
						>
							Save
						</Button>
					</div>
				</Popover.Content>
			</Popover.Root>
		{/each}
	{/if}
</section>
