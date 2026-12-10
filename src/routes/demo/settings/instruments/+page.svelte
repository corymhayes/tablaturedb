<script lang="ts">
	import { getContext } from "svelte";
	import { toast } from "svelte-sonner";

	import * as Field from "$lib/components/ui/field";
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Label } from "$lib/components/ui/label";
	import * as Popover from "$lib/components/ui/popover";
	import ManagementRow from "$lib/components/management-row.svelte";
	import {
		DEMO_SETTINGS_CONTEXT,
		type DemoSettingsState
	} from "$lib/types/demo-settings";

	const demoSettings = getContext<DemoSettingsState>(DEMO_SETTINGS_CONTEXT);

	let newInstrumentName = $state("");
	let editingInstrumentId = $state<string | null>(null);
	let editingInstrumentName = $state("");
	let addError = $state("");
	let editError = $state("");

	function addInstrument(event: SubmitEvent) {
		event.preventDefault();
		const name = newInstrumentName.trim();

		if (!name) return;
		if (demoSettings.instruments.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
			addError = `${name} already exists`;
			return;
		}

		const id = crypto.randomUUID();
		demoSettings.instruments.push({ id, name, isDefault: false });
		demoSettings.tunings.push({
			id: crypto.randomUUID(),
			instrumentId: id,
			name: "Standard",
			notes: name.toLowerCase().includes("bass") ? "E A D G" : "E A D G B E",
			isDefault: true
		});

		newInstrumentName = "";
		addError = "";
		toast.success("Instrument and Standard tuning added to the demo.");
	}

	function beginEditing(id: string, name: string) {
		editingInstrumentId = id;
		editingInstrumentName = name;
		editError = "";
	}

	function saveInstrument(id: string) {
		const name = editingInstrumentName.trim();	
		if (!name) return;
		if (
			demoSettings.instruments.some(
				(item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase()
			)
		) {
			editError = `${name} already exists`;
			return;
		}

		demoSettings.instruments = demoSettings.instruments.map((item) =>
			item.id === id ? { ...item, name } : item
		);
		editingInstrumentId = null;
		toast.success("Instrument renamed in the demo.");
	}

	function setDefaultInstrument(id: string) {
		demoSettings.instruments = demoSettings.instruments.map((item) => ({
			...item,
			isDefault: item.id === id
		}));
		toast.success("Default instrument changed in the demo.");
	}

	function deleteInstrument(id: string) {
		demoSettings.instruments = demoSettings.instruments.filter((item) => item.id !== id);
		demoSettings.tunings = demoSettings.tunings.filter((item) => item.instrumentId !== id);
		toast.success("Instrument removed from the demo.");
	}
</script>

<section class="flex max-w-xl flex-col gap-4">
	<h2 class="font-mono text-md font-light uppercase tracking-widest mb-6">Manage Instruments</h2>

	<form onsubmit={addInstrument}>
		<Field.Field class="space-y-1.5 mt-6">
			<Label for="demo-instrument">Instrument</Label>
			<div class="flex gap-2">
				<div class="w-full flex flex-col">
					<Input
						id="demo-instrument"
						class="font-sans"
						bind:value={newInstrumentName}
						oninput={() => (addError = "")}
						required
					/>
					{#if addError}
						<span class="text-destructive-foreground font-sans text-xs font-medium">{addError}</span>
					{/if}
				</div>
				<Button type="submit" variant="outline">Add</Button>
			</div>
		</Field.Field>
	</form>

	<div class="w-full h-px bg-border"></div>
	{#each demoSettings.instruments as instrument (instrument.id)}
		<Popover.Root
			open={editingInstrumentId === instrument.id}
			onOpenChange={(open) => {
				if (!open && editingInstrumentId === instrument.id) editingInstrumentId = null;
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
						onclick={() => beginEditing(instrument.id, instrument.name)}
					>
						<img src="/pencil-simple.svg" alt="" class="size-4" />
					</Popover.Trigger>
				{/snippet}
			</ManagementRow>

			<Popover.Content side="left" class="w-80 bg-background">
				<div class="flex flex-col gap-4">
					<Field.Field class="space-y-1.5">
						<Label for={`demo-instrument-${instrument.id}`}>Instrument</Label>
						<Input
							id={`demo-instrument-${instrument.id}`}
							class="font-sans"
							bind:value={editingInstrumentName}
							oninput={() => (editError = "")}
							required
						/>
						{#if editError}
							<span class="text-destructive-foreground font-sans text-xs font-medium">{editError}</span>
						{/if}
					</Field.Field>
					<Button
						type="button"
						variant="outline"
						class="w-fit self-end"
						onclick={() => saveInstrument(instrument.id)}
					>
						Save
					</Button>
				</div>
			</Popover.Content>
		</Popover.Root>
	{/each}
</section>
