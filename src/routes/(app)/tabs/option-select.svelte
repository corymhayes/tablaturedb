<script lang="ts">
	type Option = { id: string; name: string };

	import { Select as BitsSelect } from "bits-ui";

	import { Label } from "$lib/components/ui/label";
	import * as Select from "$lib/components/ui/select";

	let {
		id,
		label,
		options,
		name,
		value = $bindable(""),
		onAdd
	}: {
		id: string;
		label: string;
		options: Option[];
		name?: string;
		value?: string;
		onAdd?: () => void;
	} = $props();

	let selectedLabel = $derived(options.find((item) => item.id === value)?.name ?? "");

	function handleValueChange(nextValue: string | undefined) {
		if (nextValue === "__add_tuning__") {
			onAdd?.();
			return;
		}

		value = nextValue ?? "";
	}
</script>

<div class="min-w-0 flex-1">
	<Label for={id} class="font-light text-xs tracking-wider uppercase mb-2">{label}</Label>

	<Select.Root type="single" {name} {value} onValueChange={handleValueChange}>
		<Select.Trigger {id} class="bg-background! focus:border-primary! h-10! w-full font-sans">
			<BitsSelect.Value class="truncate font-sans">{selectedLabel}</BitsSelect.Value>
		</Select.Trigger>
		<Select.Content class="bg-[#0a0a0a]">
			{#each options as item (item.id)}
				<Select.Item value={item.id} class="truncate">
					{item.name}
				</Select.Item>
			{/each}
			{#if onAdd}
				<Select.Separator />
				<Select.Item value="__add_tuning__" class="text-primary focus:text-primary">
					+ Add tuning...
				</Select.Item>
			{/if}
		</Select.Content>
	</Select.Root>
</div>
