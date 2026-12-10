<script lang="ts">
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import * as Dialog from "$lib/components/ui/dialog";
	import { Input } from "$lib/components/ui/input";
	import { Spinner } from "$lib/components/ui/spinner";

	import OptionSelect from "./option-select.svelte";
	import * as Field from "$lib/components/ui/field";

	let {
		showAddDialog = $bindable(false)
	}: {
		showAddDialog?: boolean;
	} = $props();

	let loading = $state(false);
	let instruments = [
		{ id: "1", name: "Guitar" },
		{ id: "2", name: "Bass" }
	];
	let tunings = [
		{ id: "1", name: "Standard" },
		{ id: "2", name: "Drop D" },
		{ id: "3", name: "Whole Step Down" }
	];
</script>

<Dialog.Root open={showAddDialog} onOpenChange={() => (showAddDialog = false)}>
	<Dialog.Content
		class="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-106.25 font-mono bg-[#0a0a0a] border border-[#292929]"
	>
		<Dialog.Header>
			<Dialog.Title class="font-mono uppercase tracking-widest text-base">Add tab</Dialog.Title>
		</Dialog.Header>

		<Field.Set class="space-y-4 mt-4">
			<Field.Group>
				<Field.Field>
					<Field.Label class="uppercase tracking-wider">Song</Field.Label>
					<Input required class="bg-background! focus:border-primary! h-10" />
				</Field.Field>
				<Field.Field>
					<Field.Label class="uppercase tracking-wider">Artist</Field.Label>
					<Input required class="bg-background! focus:border-primary! h-10" />
				</Field.Field>
				<div class="flex gap-4 flex-col sm:flex-row sm:justify-between">
					<OptionSelect id="instrument-select" label="Instrument" options={instruments} />

					<Field.Field class="flex-1">
						<OptionSelect id="tuning-select" label="Tuning" options={tunings} name="tuning" />
					</Field.Field>
				</div>
				<Field.Field>
					<Field.Label class="uppercase tracking-wider">Link</Field.Label>
					<Input required class="bg-background! focus:border-primary! h-10" />
				</Field.Field>
			</Field.Group>
		</Field.Set>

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
	</Dialog.Content>
</Dialog.Root>
