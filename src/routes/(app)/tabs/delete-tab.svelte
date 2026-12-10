<script lang="ts">
	import { enhance } from "$app/forms";
	import { toast } from "svelte-sonner";

	import * as AlertDialog from "$lib/components/ui/alert-dialog";
	import { Spinner } from "$lib/components/ui/spinner";

	let {
		id,
		song,
		open = $bindable(false)
	}: { id: string; song: string; open?: boolean } = $props();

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
			<form
				method="POST"
				action="?/deleteTab"
				onsubmit={() => (loading = true)}
				use:enhance={() => {
					return async ({ result, update }) => {
						loading = false;

						if (result.type === "success") {
							open = false;
							await update({ invalidateAll: true });
							toast.success("Tab deleted successfully");
						} else {
							await update({ reset: false });
							toast.error("Could not delete this tab. Please try again.");
						}
					};
				}}
			>
				<input type="hidden" name="id" value={id} />
				<AlertDialog.Action type="submit" variant="destructive" disabled={loading}>
					{#if loading}
						<Spinner />
					{:else}
						Delete
					{/if}
				</AlertDialog.Action>
			</form>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
