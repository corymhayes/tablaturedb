<script lang="ts">
	import { setContext } from "svelte";
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import * as Tooltip from "$lib/components/ui/tooltip";
	import {
		DEMO_SETTINGS_CONTEXT,
		type DemoSettingsState
	} from "$lib/types/demo-settings";

	let { children } = $props();

	const demoSettings = $state<DemoSettingsState>({
		currentEmail: "john@tablaturedb.com",
		instruments: [
			{ id: "demo-guitar", name: "Guitar", isDefault: true },
			{ id: "demo-bass", name: "Bass", isDefault: false }
		],
		tunings: [
			{
				id: "demo-guitar-standard",
				instrumentId: "demo-guitar",
				name: "Standard",
				notes: "E A D G B E",
				isDefault: true
			},
			{
				id: "demo-guitar-drop-d",
				instrumentId: "demo-guitar",
				name: "Drop D",
				notes: "D A D G B E",
				isDefault: false
			},
			{
				id: "demo-bass-standard",
				instrumentId: "demo-bass",
				name: "Standard",
				notes: "E A D G",
				isDefault: true
			}
		]
	});

	setContext(DEMO_SETTINGS_CONTEXT, demoSettings);

	const links = [
		{ name: "Account", href: "/demo/settings/account" },
		{ name: "Tunings", href: "/demo/settings/tunings" },
		{ name: "Instruments", href: "/demo/settings/instruments" }
	] as const;
</script>

<div class="mt-10 min-w-0 w-full flex-1 pl-2 pr-6 sm:px-6 lg:mt-20">
	<Tooltip.Provider>
		<div class="flex min-w-0 flex-col gap-8 lg:flex-row">
			<aside class="w-full shrink-0 border-b border-border pb-6 lg:w-60 lg:border-b-0 lg:pb-0">
				<nav aria-label="Settings">
					<ul class="flex flex-col gap-6">
						{#each links as link (link.href)}
							{#if page.url.pathname === link.href}
								<li class="border-l border-primary pl-3 -ml-3">
									<a
										href={resolve(link.href)}
										class="text-primary font-mono font-light uppercase tracking-widest text-sm"
										>{link.name}</a
									>
								</li>
							{:else}
								<li class="font-mono font-light hover:text-primary cursor-pointer">
									<a
										href={resolve(link.href)}
										class="font-mono font-light uppercase tracking-widest text-sm">{link.name}</a
									>
								</li>
							{/if}
						{/each}
					</ul>
				</nav>
			</aside>

			<div class="min-w-0 flex-1 lg:border-l lg:border-border lg:pl-10">
				<p class="mb-6 text-xs font-sans text-muted-foreground">
					Demo changes are temporary and reset when you refresh.
				</p>
				{@render children()}
			</div>
		</div>
	</Tooltip.Provider>
</div>
