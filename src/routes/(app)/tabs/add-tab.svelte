<script lang="ts">
	import type { AddTabSchema } from "$lib/schema";
	import type { SuperValidated, Infer } from "sveltekit-superforms";

	import { untrack } from "svelte";
	import { toast } from "svelte-sonner";
	import { superForm } from "sveltekit-superforms";
	import { zod4Client } from "sveltekit-superforms/adapters";

	import * as Form from "$lib/components/ui/form";
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import * as Dialog from "$lib/components/ui/dialog";
	import { Input } from "$lib/components/ui/input";
	import { Spinner } from "$lib/components/ui/spinner";
	import { addTabSchema } from "$lib/schema";

	import OptionSelect from "./option-select.svelte";
	import AddTuning from "./add-tuning.svelte";

	let {
		showAddDialog,
		closeAddDialog,
		form: initialForm,
		tunings,
		instruments
	}: {
		showAddDialog: boolean;
		closeAddDialog: (refresh?: boolean) => Promise<void | void>;
		form: SuperValidated<Infer<AddTabSchema>>;
		tunings: Array<{
			id: string;
			name: string;
			isDefault: boolean;
			instrumentId: string;
			userId: string | null;
			createdAt: Date;
		}>;
		instruments: Array<{ id: string; name: string; isDefault: boolean }>;
	} = $props();

	let loading = $state(false);
	let open = $state(false);
	let onOpenChange = $state(() => (open = false));
	let tuning = $state("");
	let instrument = $state("");

	let selectedTunings = $derived(tunings.filter((item) => item.instrumentId === instrument));
	let defaultTuning = $derived(
		selectedTunings.find((tuning) => tuning.isDefault) ?? selectedTunings[0]
	);

	const form = superForm(
		untrack(() => initialForm),
		{
			validators: zod4Client(addTabSchema)
		}
	);

	const { form: formData } = form;

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();

		const formElement = event.currentTarget as HTMLFormElement;
		const parsed = addTabSchema.safeParse(Object.fromEntries(new FormData(formElement)));

		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Check the tab details and try again.");
			return;
		}

		loading = true;

		try {
			const response = await fetch("/api/tabs", {
				method: "POST",
				body: new FormData(formElement)
			});

			const result: { message?: string } = await response.json();

			if (!response.ok) {
				toast.error(result.message ?? "Could not add the tab. Please try again.");
				return;
			}

			form.reset();
			await closeAddDialog(true);
			toast.success("Tab added successfully");
		} catch {
			toast.error("Could not add the tab. Please try again.");
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		const tuningIsAvailable = selectedTunings.some((item) => item.id === tuning);

		if (!tuningIsAvailable) {
			tuning = defaultTuning?.id ?? "";
		}
	});

	$effect(() => {
		const instrumentIsAvailable = instruments.some((item) => item.id === instrument);

		if (!instrumentIsAvailable) {
			instrument = instruments.find((item) => item.isDefault)?.id ?? instruments[0]?.id ?? "";
		}
	});
</script>

<Dialog.Root
	open={showAddDialog}
	onOpenChange={(nextOpen) => {
		if (!nextOpen) {
			tuning = "";
			form.reset();
			void closeAddDialog();
		}
	}}
>
	<Dialog.Content
		class="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-106.25 font-mono bg-[#0a0a0a] border border-[#292929]"
	>
		<Dialog.Header>
			<Dialog.Title class="font-mono uppercase tracking-widest text-base">Add tab</Dialog.Title>
		</Dialog.Header>

		<form onsubmit={handleSubmit} class="mt-4 space-y-4">
			<Form.Field {form} name="song">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label class="font-light text-xs tracking-wider">
							Song
							<span class="tracking-wider text-[10px] text-white/50">(required)</span>
						</Form.Label>
						<Input
							{...props}
							required
							bind:value={$formData.song}
							class="bg-background! font-sans focus:border-primary! h-10"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="artist">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label class="font-light text-xs tracking-wider">Artist</Form.Label>
						<Input
							{...props}
							bind:value={$formData.artist}
							class="bg-background! focus:border-primary! h-10 w-full"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<div class="flex flex-col sm:flex-row sm:justify-between gap-4">
				<OptionSelect
					id="add-instrument-select"
					label="Instrument"
					options={instruments}
					bind:value={instrument}
				/>

				<Form.Field {form} name="tuning" class="flex-1">
					<Form.Control>
						<OptionSelect
							id="add-tuning-select"
							label="Tuning"
							options={selectedTunings}
							name="tuning"
							bind:value={tuning}
							onAdd={() => (open = true)}
						/>
					</Form.Control>
					<Form.FieldErrors />
				</Form.Field>
			</div>

			<Form.Field {form} name="link">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label class="font-light text-xs tracking-wider">Link</Form.Label>
						<Input
							{...props}
							type="url"
							bind:value={$formData.link}
							class="bg-background! w-full focus:border-primary! h-10"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Dialog.Footer class="flex flex-col-rev sm:flex-row gap-4">
				<Dialog.Close type="button" class={[buttonVariants({ variant: "secondary" })]}>
					Cancel
				</Dialog.Close>
				<Button type="submit" disabled={loading} class={[buttonVariants({ variant: "outline" })]}>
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

<AddTuning {open} {onOpenChange} bind:tuning instrumentId={instrument} />
