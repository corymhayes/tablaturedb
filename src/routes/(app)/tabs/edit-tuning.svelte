<script lang="ts">
	import type { SuperValidated, Infer } from "sveltekit-superforms";
	import type { EditTuningSchema } from "$lib/schema";

	import { getContext } from "svelte";
	import { zod4Client } from "sveltekit-superforms/adapters";
	import { toast } from "svelte-sonner";
	import { superForm } from "sveltekit-superforms";

	import { editTuningSchema } from "$lib/schema";

	import * as Dialog from "$lib/components/ui/dialog";
	import * as Form from "$lib/components/ui/form";
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Spinner } from "$lib/components/ui/spinner";

	const editTuning = getContext("editTuning") as SuperValidated<Infer<EditTuningSchema>>;

	let { open, onOpenChange, tuning } = $props();
	let loading = $state(false);

	const form = superForm(editTuning, {
		id: "edit-tuning",
		validators: zod4Client(editTuningSchema),
		onSubmit() {
			loading = true;
		},
		onResult() {
			loading = false;
		},
		onUpdated({ form: _form }) {
			if (_form.valid) {
				form.reset();
				open = false;
				toast.success("Tuning updated");
			} else if (_form.message) {
				toast.error(_form.message);
			}
		}
	});

	const { form: formData, enhance } = form;

	$effect(() => {
		if (open && tuning) {
			$formData.id = tuning.id;
			$formData.name = tuning.name;
		}
	});
</script>

<Dialog.Root {open} {onOpenChange}>
	<Dialog.Content>
		<Dialog.Header>
			<Dialog.Title>Edit tuning</Dialog.Title>
		</Dialog.Header>
		<form method="POST" action="?/editTuning" use:enhance class="space-y-4">
			<input type="hidden" name="id" value={$formData.id} />
			<Form.Field {form} name="name">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Tuning</Form.Label>
						<Input {...props} type="text" required bind:value={$formData.name} />
					{/snippet}
				</Form.Control>
			</Form.Field>
			<Dialog.Footer>
				<Dialog.Close type="button" class={buttonVariants({ variant: "outline" })}>
					Cancel
				</Dialog.Close>
				<Button type="submit" disabled={loading}>
					{#if loading}
						<Spinner />
					{:else}
						Update
					{/if}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
