<script lang="ts">
	import { Select as SelectPrimitive } from "bits-ui";
	import { cn, type WithoutChild } from "$lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		value,
		label,
		children: childrenProp,
		...restProps
	}: WithoutChild<SelectPrimitive.ItemProps> = $props();
</script>

<SelectPrimitive.Item
	bind:ref
	{value}
	{label}
	data-slot="select-item"
	class={cn(
		"focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground min-h-10 gap-2 rounded-xs px-2 py-1 pr-6 pl-2 font-sans text-xs/relaxed [&_svg:not([class*='size-'])]:size-3.5 relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
		"data-highlighted:bg-background data-highlighted:text-foreground",
		className
	)}
	{...restProps}
>
	{#snippet children({ selected, highlighted })}
		<!-- <span
			class="pointer-events-none absolute right-4 flex items-center justify-center text-primary"
		>
			{#if selected}
				<img src="/check.svg" alt="" />
			{/if}
		</span> -->
		<span
			class="min-w-0 max-w-full min-h-10 flex-1 flex items-center truncate hover:border-l hover:border-primary pl-2"
			style={selected ? "color: var(--primary)" : ""}
		>
			{#if childrenProp}
				{@render childrenProp({ selected, highlighted })}
			{:else}
				{label || value}
			{/if}
		</span>
	{/snippet}
</SelectPrimitive.Item>
