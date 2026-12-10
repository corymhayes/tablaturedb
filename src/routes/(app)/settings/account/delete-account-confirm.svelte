<script lang="ts">
	import { toast } from "svelte-sonner";
	import { authClient } from "$lib/auth-client";

	import * as AlertDialog from "$lib/components/ui/alert-dialog";
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Spinner } from "$lib/components/ui/spinner";

	let open = $state(false);
	let loading = $state(false);

	const userDeleteAction = async () => {
		if (loading) return;

		loading = true;

		try {
			const { error } = await authClient.deleteUser({
				callbackURL: "/account-deleted"
			});

			if (error) {
				toast.error(error.message || "Could nt start account deletion.");
				return;
			}

			toast.message("Confirmation email sent", {
				description: "Check your email for the link to confirm account deletion."
			});

			await new Promise((resolve) => setTimeout(resolve, 1000));
			open = false;
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Could not start account deletion");
		} finally {
			loading = false;
		}
	};
</script>

<AlertDialog.Root
	bind:open
	onOpenChange={(nextOpen) => {
		if (!loading) open = nextOpen;
	}}
>
	<AlertDialog.Trigger class={[buttonVariants({ variant: "destructive" }), "w-fit"]}>
		Delete account
	</AlertDialog.Trigger>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title class="font-mono uppercase tracking-wider">
				Delete Account
			</AlertDialog.Title>

			<AlertDialog.Description class="font-sans">
				Are you sure you want to delete your account? We'll send you an email to confirm
			</AlertDialog.Description>
		</AlertDialog.Header>

		<AlertDialog.Footer>
			<AlertDialog.Cancel variant="secondary" disabled={loading}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action type="button" variant="destructive" onclick={userDeleteAction}>
				{#if loading}
					<Spinner />
					Sending...
				{:else}
					Confirm
				{/if}
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
