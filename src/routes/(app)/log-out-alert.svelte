<script lang="ts">
	import { enhance } from "$app/forms";

	import * as AlertDialog from "$lib/components/ui/alert-dialog";
	import { Spinner } from "$lib/components/ui/spinner";

	let {
		showLogOutAlert,
		closeLogOutAlert
	}: {
		showLogOutAlert: boolean;
		closeLogOutAlert: () => void;
	} = $props();

	let loading = $state(false);
</script>

<AlertDialog.Root bind:open={showLogOutAlert} onOpenChange={() => closeLogOutAlert()}>
	<AlertDialog.Content class="bg-[#0a0a0a] border-border">
		<AlertDialog.Header>
			<AlertDialog.Title class="font-mono uppercase tracking-wider">Log out</AlertDialog.Title>
			<AlertDialog.Description class="font-sans"
				>Are you sure you want to log out?</AlertDialog.Description
			>
		</AlertDialog.Header>
		<AlertDialog.Footer class="font-mono">
			<AlertDialog.Cancel variant="secondary">Cancel</AlertDialog.Cancel>
			<form method="POST" action="/tabs?/signOut" onsubmit={() => (loading = true)} use:enhance>
				<AlertDialog.Action type="submit" disabled={loading} variant="outline">
					{#if loading}
						<Spinner />
					{:else}
						Log out
					{/if}
				</AlertDialog.Action>
			</form>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
