<script lang="ts">
	import { Toaster as Sonner, type ToasterProps as SonnerProps } from "svelte-sonner";
	import { mode } from "mode-watcher";
	import Loader2Icon from "@lucide/svelte/icons/loader-2";
	import CircleCheckIcon from "@lucide/svelte/icons/circle-check";
	import OctagonXIcon from "@lucide/svelte/icons/octagon-x";
	import InfoIcon from "@lucide/svelte/icons/info";
	import TriangleAlertIcon from "@lucide/svelte/icons/triangle-alert";

	let { ...restProps }: SonnerProps = $props();
</script>

<Sonner
	theme={mode.current}
	class="toaster group"
	toastOptions={{
		unstyled: true,
		classes: {
			toast:
				"bg-background border border-primary w-xs p-4 rounded-sm font-mono text-xs flex items-start gap-2",
			icon: "shrink-0",
			content: "min-w-0 flex-1 flex flex-col gap-1",
			title: "uppercase tracking-widest text-foreground",
			description: "font-sans text-muted-foreground!"
		}
		// class: "uppercase font-mono tracing-widest font-light",
		// descriptionClass: "font-sans text-sm"
	}}
	style="
		--normal-bg: var(--color-popover);
		--normal-text: var(--color-muted-foreground);
		--normal-border: var(--color-primary);
		--success-bg: var(--color-accent);
		--success-border: var(--color-primary);
		--error-bg: var(--color-popover);
		--error-border: var(--color-destructive-foreground);
		--error-text: var(--color-popover-foreground);
	"
	{...restProps}
>
	{#snippet loadingIcon()}
		<Loader2Icon class="size-4 animate-spin" />
	{/snippet}
	{#snippet successIcon()}
		<CircleCheckIcon class="size-4" />
	{/snippet}
	{#snippet errorIcon()}
		<OctagonXIcon class="size-4" />
	{/snippet}
	{#snippet infoIcon()}
		<InfoIcon class="size-4" />
	{/snippet}
	{#snippet warningIcon()}
		<TriangleAlertIcon class="size-4" />
	{/snippet}
</Sonner>

<!-- style="--normal-bg: var(--color-popover); --normal-text: var(--color-popover-foreground); --normal-border: var(--color-border);" -->
