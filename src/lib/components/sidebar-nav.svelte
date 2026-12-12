<script lang="ts">
	import { resolve } from "$app/paths";
	import { page } from "$app/state";

	import * as Sidebar from "$lib/components/ui/sidebar";

	const sidebar = Sidebar.useSidebar();
	const links = [
		{
			name: "Tab library",
			href: "/tabs",
			icon: "/books.svg",
			hoverIcon: "/books-hover.svg",
			activeIcon: "/books-hover.svg"
		},
		{
			name: "Favorites",
			href: "/favorites",
			icon: "/heart.svg",
			hoverIcon: "/heart-hover.svg",
			activeIcon: "/heart-hover.svg"
		},
		{
			name: "Your setup",
			href: "/settings/tunings",
			icon: "/gear-six.svg",
			hoverIcon: "/gear-six-hover.svg",
			activeIcon: "/gear-six-hover.svg"
		}
	] as const;
</script>

<nav aria-label="Primary">
	<ul class="flex flex-col gap-4">
		{#each links as link (link.href)}
			{@const isActive =
				link.name === "Your setup"
					? page.url.pathname.startsWith("/settings/") && page.url.pathname !== "/settings/account"
					: page.url.pathname === link.href}

			<li
				class={[
					"group/menu-item flex w-full pl-4 min-h-11 items-center",
					isActive ? "border-l border-primary text-primary" : "hover:text-primary"
				]}
			>
				<a
					href={resolve(link.href)}
					aria-current={isActive ? "page" : undefined}
					onclick={() => sidebar.setOpenMobile(false)}
					class="flex gap-2 text-xs uppercase tracking-wider py-4"
				>
					{#if isActive}
						<img src={link.activeIcon} alt="" />
					{:else}
						<img src={link.icon} alt="" class="group-hover/menu-item:hidden" />
						<img src={link.hoverIcon} alt="" class="hidden group-hover/menu-item:block" />
					{/if}

					{link.name}
				</a>
			</li>
		{/each}
	</ul>
</nav>
