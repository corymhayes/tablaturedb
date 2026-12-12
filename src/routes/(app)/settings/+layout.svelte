<script lang="ts">
	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import * as Tooltip from "$lib/components/ui/tooltip";

	let { children } = $props();

	const links = [
		{ name: "Tunings", href: "/settings/tunings" },
		{ name: "Instruments", href: "/settings/instruments" }
	] as const;
</script>

<div class="mt-10 min-w-0 w-full flex-1 pl-2 pr-6 sm:px-6 lg:mt-20">
	<Tooltip.Provider>
		<div class="flex min-w-0 flex-col gap-8 lg:flex-row">
			{#if page.url.pathname !== "/settings/account"}
				<aside class="w-full shrink-0 border-b border-border pb-6 lg:w-60 lg:border-b-0">
					<nav aria-label="Your setup">
						<ul class="flex flex-col gap-6">
							{#each links as link (link.href)}
								{#if page.url.pathname === link.href}
									<li class="border-l border-primary pl-3 -ml-3">
										<a
											href={resolve(link.href)}
											class="text-primary uppercase tracking-widest text-sm">{link.name}</a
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
				<div class="min-w-0 flex-1 lg:border-l lg:border-border lg:pl-10 lg:mb-10">
					{@render children()}
				</div>
			{:else}
				{@render children()}
			{/if}
		</div>
	</Tooltip.Provider>
</div>
