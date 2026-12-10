<script lang="ts">
	import type { Snippet } from "svelte";

	import { Button } from "$lib/components/ui/button";
	import * as Tooltip from "$lib/components/ui/tooltip";

	import Delete from "./delete.svelte";

	let {
		name,
		description,
		isDefault,
		disableReason,
		onEdit,
		onDelete,
		setDefault,
		editAction
	}: {
		name: string;
		description?: string;
		isDefault?: boolean;
		disableReason?: string;
		onEdit?: () => void;
		onDelete?: () => void;
		setDefault?: () => void;
		editAction?: Snippet;
	} = $props();
</script>

<Tooltip.Provider>
	<div class="flex min-w-0 items-center justify-between gap-4 py-3 hover:bg-white/2 -mx-3 px-3">
		<!-- Main content -->
		<div class="flex min-w-0 flex-1 flex-col gap-1">
			<div class="flex min-w-0 items-center justify-between gap-2">
				<span class="min-w-0 truncate text-sm font-sans">
					{name}
				</span>
			</div>

			{#if description}
				<span class="truncate text-xs text-muted-foreground tracking-widest font-mono">
					{description}
				</span>
			{/if}
		</div>

		<!-- Actions -->
		<div class="flex shrink-0 items-center gap-2">
			{#if isDefault}
				{@render defaultBadge("Default")}
			{/if}

			{#if !isDefault && setDefault}
				<Button class="text-[10px] px-3 h-6" variant="outline" onclick={setDefault}
					>Set default</Button
				>
			{/if}

			{#if editAction}
				{@render editAction()}
			{:else}
				<Button variant="ghost" size="icon" aria-label={`Edit ${name}`} onclick={onEdit}>
					<img src="/pencil-simple.svg" alt="" class="size-4" />
				</Button>
			{/if}

			{#if isDefault}
				<Tooltip.Root>
					<Tooltip.Trigger>
						<span class="inline-flex">
							<Button variant="ghost" size="icon" aria-label={`Delete ${name}`} disabled>
								<img src="/trash-simple.svg" alt="" class="size-4" />
							</Button>
						</span>
					</Tooltip.Trigger>
					<Tooltip.Content side="right" class="max-w-40">{disableReason}</Tooltip.Content>
				</Tooltip.Root>
			{:else}
				<Delete {name} {onDelete} />
			{/if}
		</div>
	</div>
</Tooltip.Provider>

{#snippet defaultBadge(value: string)}
	<span
		class="border px-3 h-6 border-border bg-secondary text-[10px] uppercase tracking-[0.15em] flex items-center text-muted-foreground"
	>
		{value}
	</span>
{/snippet}
