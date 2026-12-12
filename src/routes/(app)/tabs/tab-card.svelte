<script lang="ts">
	import type { Tab } from "./columns";
	import type { SuperValidated, Infer } from "sveltekit-superforms";
	type Instrument = { id: string; name: string; isDefault: boolean };
	type Tuning = { id: string; name: string; instrumentId: string; isDefault: boolean };
	type TuningsState = { items: Tuning[] };

	import { getContext, untrack } from "svelte";
	import { superForm } from "sveltekit-superforms";
	import { zod4Client } from "sveltekit-superforms/adapters";
	import { toast } from "svelte-sonner";
	import { Select as BitsSelect } from "bits-ui";

	import { updateTabSchema, type UpdateTabSchema } from "$lib/schema";

	import * as Form from "$lib/components/ui/form";
	import * as Select from "$lib/components/ui/select";
	import { Button } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";

	import Favorite from "./favorite.svelte";
	import DeleteTab from "./delete-tab.svelte";

	const initialForm = getContext("form") as SuperValidated<Infer<UpdateTabSchema>>;
	const instruments = getContext<Instrument[]>("instruments");
	const tuningsState = getContext<TuningsState>("tunings");

	let { tab }: { tab: Tab } = $props();

	let editing = $state(false);
	let loading = $state(false);
	let instrument = $state("");
	let tuning = $state("");
	let deleteOpen = $state(false);

	let tunings = $derived(tuningsState.items);
	let selectedTunings = $derived(tunings.filter((item) => item.instrumentId === instrument));

	const form = superForm(initialForm, {
		id: untrack(() => `update-${tab.id}`),
		validators: zod4Client(updateTabSchema),
		onSubmit: () => (loading = true),
		onResult: () => (loading = false),
		onUpdated({ form: updatedForm }) {
			if (updatedForm.valid) {
				editing = false;
				toast.success("Tab updated successfully");
			} else if (updatedForm.message) {
				toast.error(updatedForm.message);
			}
		}
	});

	const { form: updateForm, enhance: updateEnhance } = form;

	function startEditing() {
		const tabInstrument = instruments.find((item) => item.name === tab.instrument);
		const currentTuning = tunings.find(
			(item) => item.name === tab.tuning && item.instrumentId === tabInstrument?.id
		);

		instrument = currentTuning?.instrumentId ?? tabInstrument?.id ?? "";
		tuning = currentTuning?.id ?? "";

		form.reset({
			data: {
				id: tab.id,
				song: tab.song,
				artist: tab.artist ?? "",
				tuning,
				link: tab.link ?? ""
			},
			newState: {
				id: tab.id,
				song: tab.song,
				artist: tab.artist ?? "",
				tuning,
				link: tab.link ?? ""
			}
		});

		editing = true;
	}

	function setInstrument(value: string) {
		instrument = value;
	}

	function setTuning(value: string) {
		tuning = value;
	}

	$effect(() => {
		if (!editing || selectedTunings.some((item) => item.id === tuning)) return;

		tuning = selectedTunings.find((item) => item.isDefault)?.id ?? selectedTunings[0]?.id ?? "";
	});
</script>

<div class="flex w-full sm:min-w-sm flex-col border border-border">
	<form method="POST" action="?/updateTab" use:updateEnhance>
		<input type="hidden" name="id" value={tab.id} />
		<div
			class="p-4 border-b border-border flex justify-between min-w-0 items-center gap-3 sm:gap-1"
		>
			<div class="flex gap-2 min-w-0 flex-1 items-center">
				<Favorite id={tab.id} isFavorite={tab.isFavorite} iconClass="translate-y-0" />

				{#if editing}
					<Form.Field {form} name="song" class="min-w-0 flex-1">
						<Form.Control>
							{#snippet children({ props })}
								<Input
									{...props}
									required
									bind:value={$updateForm.song}
									class="border-0 border-b border-border m-0 h-6 flex-1 w-full min-w-0"
								/>
							{/snippet}
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>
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
						<Button
							size="icon"
							href={tab.link}
							target="_blank"
							variant="ghost"
							rel="noopener noreferrer"
						>
							<img src="/link-simple.svg" alt="" />
						</Button>
					{/if}

					<Button size="icon" variant="ghost" onclick={() => startEditing()}>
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
					<Form.Field {form} name="artist">
						<Form.Control>
							{#snippet children({ props })}
								<Input
									{...props}
									type="text"
									bind:value={$updateForm.artist}
									class="font-sans text-sm border-0 border-b border-border m-0 h-6 py-0!"
								/>
							{/snippet}
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>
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
					<Form.Field {form} name="tuning" class="min-w-0">
						<Form.Control>
							{@render cardSelect(`tuning-${tab.id}`, selectedTunings, tuning, setTuning, "tuning")}
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>
				{:else}
					<div class="font-sans text-sm">{tab.tuning}</div>
				{/if}
			</div>
			{#if editing}
				<div class="grid grid-cols-[125px_minmax(0,1fr)] items-center py-4">
					<div class="uppercase text-xs text-muted-foreground tracking-wider">link</div>
					<Form.Field {form} name="link">
						<Form.Control>
							{#snippet children({ props })}
								<Input
									{...props}
									type="url"
									bind:value={$updateForm.link}
									class="font-sans text-sm border-0 border-b border-border m-0 h-6 py-0! w-full"
								/>
							{/snippet}
						</Form.Control>
						<Form.FieldErrors />
					</Form.Field>
				</div>
			{/if}
		</div>
	</form>

	<DeleteTab id={tab.id} song={tab.song} bind:open={deleteOpen} />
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
