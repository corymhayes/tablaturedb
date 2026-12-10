<script lang="ts">
	import * as AlertDialog from "$lib/components/ui/alert-dialog";
	import { Button } from "$lib/components/ui/button";

	let { name, onDelete }: { name: string; onDelete?: () => void } = $props();
</script>

<AlertDialog.Root>
	<AlertDialog.Trigger>
		<Button variant="ghost" size="icon">
			<img src="/trash-simple.svg" alt="" class="size-4" />
		</Button>
	</AlertDialog.Trigger>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title class="font-mono font-light uppercase tracking-wider">
				Are you sure?
			</AlertDialog.Title>
			<AlertDialog.Description class="text-primary-foreground font-light">
				This action cannot be undone. This will permanently delete
				<span class="text-primary">
					{name}
				</span>
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel
				class="border border-transparent bg-background text-muted-foreground hover:border-border hover:bg-background font-light text-xs"
				>Cancel</AlertDialog.Cancel
			>
			<AlertDialog.Action variant="destructive" class="text-xs" onclick={onDelete}
				>Delete</AlertDialog.Action
			>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
