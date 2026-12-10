<script lang="ts">
	import type { SuperValidated, Infer } from "sveltekit-superforms";
	import type { AddTuningSchema } from "$lib/schema.js";

	import { getContext } from "svelte";
	import { toast } from "svelte-sonner";
	import { superForm } from "sveltekit-superforms";
	import { zod4Client } from "sveltekit-superforms/adapters";

	import * as Dialog from "$lib/components/ui/dialog";
	import * as Form from "$lib/components/ui/form";
	import { Button, buttonVariants } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Spinner } from "$lib/components/ui/spinner";
	import { addTuningSchema } from "$lib/schema.js";

	const addTuning = getContext("addTuning") as SuperValidated<Infer<AddTuningSchema>>;

	let {
		open,
		onOpenChange,
		tuning = $bindable(),
		instrumentId
	}: {
		open: boolean;
		onOpenChange: (value: boolean) => void;
		tuning: string;
		instrumentId: string;
	} = $props();
	const instanceId = $props.id();
	let loading = $state(false);

	const formId = `add-tuning-${instanceId}`;
	let pendingTuningId: string | undefined;

	const form = superForm(addTuning, {
		id: formId,
		validators: zod4Client(addTuningSchema),
		onSubmit() {
			loading = true;
		},
		onResult({ result }) {
			loading = false;
			if (result.type === "success") {
				pendingTuningId = result.data?.newTuningId;
			}
		},
		onUpdated({ form: _form }) {
			if (_form.message) {
				toast.error(_form.message);
				return;
			}

			if (_form.valid) {
				if (pendingTuningId) {
					tuning = pendingTuningId;
					pendingTuningId = undefined;
				}

				form.reset();
				onOpenChange(false);
				toast.success("Tuning added");
			}
		}
	});

	const { form: formData, enhance } = form;

	$effect(() => {
		$formData.instrumentId = instrumentId;
	});
</script>

<Dialog.Root {open} {onOpenChange}>
	<Dialog.Content class="font-mono bg-[#0a0a0a]">
		<Dialog.Header>
			<Dialog.Title class="font-mono uppercase tracking-wider">Add tuning</Dialog.Title>
		</Dialog.Header>
		<form method="POST" action="?/addTuning" use:enhance class="flex flex-col gap-4">
			<input type="hidden" name="instrumentId" value={$formData.instrumentId} />
			<Form.Field {form} name="tuning" class="spacy-y-1.5">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Tuning</Form.Label>
						<Input
							{...props}
							type="text"
							required
							bind:value={$formData.tuning}
							class="font-sans"
						/>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Form.Field {form} name="notes" class="spacy-y-1.5">
				<Form.Control>
					{#snippet children({ props })}
						<Form.Label>Notes</Form.Label>
						<Input {...props} type="text" required bind:value={$formData.notes} class="font-sans" />
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>

			<Dialog.Footer class="flex gap-4">
				<Dialog.Close type="button" class={buttonVariants({ variant: "secondary" })}>
					Cancel
				</Dialog.Close>
				<Button type="submit" variant="outline" disabled={loading}>
					{#if loading}
						<Spinner />
					{:else}
						Add
					{/if}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
