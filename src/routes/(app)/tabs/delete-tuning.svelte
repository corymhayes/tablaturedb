<script lang="ts">
	import { enhance } from "$app/forms";
	import { toast } from "svelte-sonner";

	import * as AlertDialog from "$lib/components/ui/alert-dialog";
	import { Spinner } from "$lib/components/ui/spinner";

	let { open, onOpenChange, id } = $props();

	let loading = $state(false);
</script>

<AlertDialog.Root {open} {onOpenChange}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete tuning</AlertDialog.Title>
			<AlertDialog.Description>Are you sure you want to delete this tuning?</AlertDialog.Description
			>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<form
				method="POST"
				action="?/deleteTuning"
				onsubmit={() => (loading = true)}
				use:enhance={() => {
					return async ({ result, update }) => {
						loading = false;

						if (result?.type === "error") {
							toast.error("Something went wrong when trying to delete. Please try again.");
						} else if (result?.type === "failure") {
							await update({ reset: false });

							const failureMessage =
								result.data && "message" in result.data && typeof result.data.message === "string"
									? result.data.message
									: "Unable to delete. Please try again";
							toast.error(failureMessage);
						} else if (result?.type === "success") {
							update();
							onOpenChange(false);
							toast.success("Tuning deleted successfully");
						}
					};
				}}
			>
				<input type="hidden" name="id" value={id} />
				<AlertDialog.Action type="submit" disabled={loading}>
					{#if loading}
						<Spinner />
					{:else}
						Continue
					{/if}
				</AlertDialog.Action>
			</form>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
