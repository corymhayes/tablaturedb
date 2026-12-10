<script lang="ts">
	import type { Tab } from "./columns";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
	import EditTab from "./edit-tab.svelte";
	import DeleteTab from "./delete-tab.svelte";

	let { id, tab }: { id: string; tab: Tab } = $props();

	let editOpen = $state(false);
	let deleteOpen = $state(false);
</script>

<div class="flex items-center justify-end gap-3">
	{@render tableActions()}
	<EditTab {tab} bind:open={editOpen} />
	<DeleteTab {id} song={tab.song} bind:open={deleteOpen} />
</div>

{#snippet tableActions()}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger class="cursor-pointer size-10 px-2">
			<img src="/dots-three-vertical.svg" alt="" />
		</DropdownMenu.Trigger>
		<DropdownMenu.Content class="bg-[#0a0a0a] min-w-35 p-2" align="end">
			<DropdownMenu.Group>
				<DropdownMenu.Item onclick={() => (editOpen = true)}>
					<img src="/pencil-simple.svg" alt="" />
					<span class="font-sans">Edit</span>
				</DropdownMenu.Item>
				<DropdownMenu.Item onclick={() => (deleteOpen = true)}>
					<img src="/trash-simple.svg" alt="" />
					<span class="font-sans">Delete</span>
				</DropdownMenu.Item>
			</DropdownMenu.Group>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}
