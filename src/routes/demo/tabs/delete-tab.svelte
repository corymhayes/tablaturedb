<script lang="ts">
	import * as AlertDialog from "$lib/components/ui/alert-dialog";
	import { Spinner } from "$lib/components/ui/spinner";

	let { song, open = $bindable(false) }: { song: string; open?: boolean } = $props();

	let loading = $state(false);
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete Tab</AlertDialog.Title>
			<AlertDialog.Description>Are you sure you want to delete {song}?</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel variant="secondary">Cancel</AlertDialog.Cancel>
			<AlertDialog.Action type="submit" variant="destructive" disabled={loading}>
				{#if loading}
					<Spinner />
				{:else}
					Delete
				{/if}
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
