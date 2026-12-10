<script lang="ts">
	import type { Tab } from "../../(app)/tabs/columns";
	import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
	import * as Dialog from "$lib/components/ui/dialog/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { Spinner } from "$lib/components/ui/spinner";

	import OptionSelect from "./option-select.svelte";
	import * as Field from "$lib/components/ui/field";

	let { tab, open = $bindable(false) }: { tab: Tab; open?: boolean } = $props();

	let instruments = [
		{ id: "1", name: "Guitar" },
		{ id: "2", name: "Bass" }
	];
	let tunings = [
		{ id: "1", name: "Standard" },
		{ id: "2", name: "Drop D" },
		{ id: "3", name: "Whole Step Down" }
	];

	let loading = $state(false);
</script>

<Dialog.Root bind:open>
	<Dialog.Content
		class="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-106.25 bg-[#0a0a0a] border border-[#292929]"
	>
		<Dialog.Header>
			<Dialog.Title class="font-mono uppercase tracking-widest">Edit tab</Dialog.Title>
		</Dialog.Header>

		<Field.Set class="space-y-4 mt-4">
			<Field.Group>
				<Field.Field>
					<Field.Label class="uppercase tracking-wider">Song</Field.Label>
					<Input required class="bg-background! focus:border-primary! h-10" value={tab.song} />
				</Field.Field>
				<Field.Field>
					<Field.Label class="uppercase tracking-wider">Artist</Field.Label>
					<Input required class="bg-background! focus:border-primary! h-10" value={tab.artist} />
				</Field.Field>
				<div class="flex gap-4 flex-col sm:flex-row sm:justify-between">
					<OptionSelect
						id="instrument-select"
						label="Instrument"
						options={instruments}
						bind:value={tab.instrument!}
					/>

					<Field.Field class="flex-1">
						<OptionSelect
							id="tuning-select"
							label="Tuning"
							options={tunings}
							name="tuning"
							bind:value={tab.tuning!}
						/>
					</Field.Field>
				</div>
				<Field.Field>
					<Field.Label class="uppercase tracking-wider">Link</Field.Label>
					<Input required class="bg-background! focus:border-primary! h-10" value={tab.link} />
				</Field.Field>
			</Field.Group>
		</Field.Set>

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
	</Dialog.Content>
</Dialog.Root>
