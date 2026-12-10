<script lang="ts">
	import type { SuperValidated, Infer } from "sveltekit-superforms";
	import type { UpdateTabSchema } from "$lib/schema";
	import type { Tab } from "./columns";
	type Instrument = { id: string; name: string; isDefault: boolean };

	import { getContext, untrack } from "svelte";
	import { zod4Client } from "sveltekit-superforms/adapters";
	import { toast } from "svelte-sonner";
	import { superForm } from "sveltekit-superforms";

	import { updateTabSchema } from "$lib/schema";

	import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
	import * as Form from "$lib/components/ui/form";
	import * as Dialog from "$lib/components/ui/dialog/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { Spinner } from "$lib/components/ui/spinner";

	import OptionSelect from "./option-select.svelte";
	import AddTuning from "./add-tuning.svelte";

	const initialForm = getContext("form") as SuperValidated<Infer<UpdateTabSchema>>;
	const tuningsState = getContext("tunings") as {
		items: Array<{
			id: string;
			name: string;
			instrumentId: string;
			userId: string | null;
			createdAt: Date;
			isDefault: boolean;
		}>;
	};
	const instruments = getContext<Instrument[]>("instruments");

	let { tab, open = $bindable(false) }: { tab: Tab; open?: boolean } = $props();

	const tunings = $derived(tuningsState.items);
	const selectedTunings = $derived(tunings.filter((tuning) => tuning.instrumentId === instrument));
	const defaultTuning = $derived(
		selectedTunings.find((tuning) => tuning.isDefault) ?? selectedTunings[0]
	);

	let loading = $state(false);
	let instrument = $state("");
	let tuning = $state("");
	let addTuningOpen = $state(false);

	const form = superForm(initialForm, {
		id: untrack(() => `update-${tab.id}`),
		validators: zod4Client(updateTabSchema),
		onSubmit() {
			loading = true;
		},
		onResult() {
			loading = false;
		},
		onUpdated({ form: _form }) {
			if (_form.valid) {
				form.reset();
				open = false;
				toast.success("Tab updated successfully");
			} else if (_form.message) {
				toast.error(_form.message);
			}
		}
	});
	const { form: updateForm, enhance: updateEnhance } = form;

	$effect(() => {
		if (!open || !tab) return;

		const tabInstrument = instruments.find((item) => item.name === tab.instrument);
		const currentTuning = tunings.find(
			(tuning) => tuning.name === tab.tuning && tuning.instrumentId === tabInstrument?.id
		);

		const initialInstrument =
			currentTuning?.instrumentId ??
			tabInstrument?.id ??
			instruments.find((item) => item.isDefault)?.id ??
			instruments[0]?.id ??
			"";

		const initialTuning =
			currentTuning ??
			tunings.find((tuning) => tuning.instrumentId === initialInstrument && tuning.isDefault) ??
			tunings.find((tuning) => tuning.instrumentId === initialInstrument);

		const initialTuningId = initialTuning?.id ?? "";

		instrument = initialInstrument;
		tuning = initialTuningId;

		form.reset({
			data: {
				id: tab.id,
				song: tab.song,
				artist: tab.artist ?? "",
				tuning: initialTuningId,
				link: tab.link ?? ""
			},
			newState: {
				id: tab.id,
				song: tab.song,
				artist: tab.artist ?? "",
				tuning: initialTuningId,
				link: tab.link ?? ""
			}
		});
	});

	$effect(() => {
		if (open && !selectedTunings.some((item) => item.id === tuning)) {
			tuning = defaultTuning?.id ?? "";
		}
	});
</script>

<Dialog.Root bind:open>
	<Dialog.Content
		class="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-106.25 bg-[#0a0a0a] border border-[#292929]"
	>
		<Dialog.Header>
			<Dialog.Title class="font-mono uppercase tracking-widest">Edit tab</Dialog.Title>
		</Dialog.Header>
		<form method="POST" action="?/updateTab" use:updateEnhance class="space-y-4 mt-4">
			<input type="hidden" name="id" value={tab.id} />
			<Form.Field {form} name="song">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label class="uppercase tracking-wider">Song</Form.Label>
						<Input
							{...props}
							required
							bind:value={$updateForm.song}
							class="bg-background! focus:border-primary! h-10"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>
			<Form.Field {form} name="artist">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label class="uppercase tracking-wider">Artist</Form.Label>
						<Input
							{...props}
							bind:value={$updateForm.artist}
							class="bg-background! focus:border-primary! h-10 w-full"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<div class="flex gap-4 flex-col sm:flex-row sm:justify-between">
				<OptionSelect
					id={`edit-instrument-${tab.id}`}
					label="Instrument"
					options={instruments}
					bind:value={instrument}
				/>

				<Form.Field {form} name="tuning" class="flex-1">
					<Form.Control>
						<OptionSelect
							id={`edit-tuning-${tab.id}`}
							label="Tuning"
							options={selectedTunings}
							name="tuning"
							bind:value={tuning}
							onAdd={() => (addTuningOpen = true)}
						/>
					</Form.Control>
					<Form.FieldErrors />
				</Form.Field>
			</div>
			<Form.Field {form} name="link">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label class="uppercase tracking-wider">Link</Form.Label>
						<Input
							{...props}
							type="url"
							bind:value={$updateForm.link}
							class="bg-background! focus:border-primary! h-10"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Dialog.Footer class="flex flex-col-rev gap-4">
				<Dialog.Close type="button" class={buttonVariants({ variant: "secondary" })}>
					Cancel
				</Dialog.Close>
				<Button type="submit" disabled={loading} class={buttonVariants({ variant: "outline" })}>
					{#if loading}
						<Spinner />
					{:else}
						Save
					{/if}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

<AddTuning
	open={addTuningOpen}
	onOpenChange={(nextOpen: boolean) => (addTuningOpen = nextOpen)}
	bind:tuning
	instrumentId={instrument}
/>
