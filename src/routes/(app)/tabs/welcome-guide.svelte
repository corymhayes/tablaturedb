<script lang="ts">
	type Step = 1 | 2 | 3;
	type InstrumentName = keyof typeof instrumentPresets;

	import { onMount } from "svelte";
	import { enhance } from "$app/forms";
	import { toast } from "svelte-sonner";

	import * as Dialog from "$lib/components/ui/dialog";
	import { Button } from "$lib/components/ui/button";

	let { userId, onboardingCompleted }: { userId: string; onboardingCompleted: boolean } = $props();

	let loading = $state(false);
	let open = $state(false);
	const welcomeKey = $derived(`tablaturedb:intro-seen:${userId}`);
	const instrumentPresets = {
		Guitar: { setupName: "Standard", setupNotes: "E A D G B e", setupLabel: "Tuning" },
		Bass: { setupName: "Standard", setupNotes: "E A D G", setupLabel: "Tuning" }
	};

	let step = $state<Step>(1);
	let instrument = $state<InstrumentName>("Guitar");
	let customizeSetup = $state(false);
	let setupName = $state(instrumentPresets.Guitar.setupName);
	let setupNotes = $state(instrumentPresets.Guitar.setupNotes);

	function selectInstrument(name: InstrumentName) {
		instrument = name;
		setupName = instrumentPresets[name].setupName;
		setupNotes = instrumentPresets[name].setupNotes;
	}

	function dismiss() {
		localStorage.setItem(welcomeKey, "true");
		open = false;
	}

	function nextStep() {
		if (step === 1) step = 2;
		else if (step === 2) step = 3;
	}

	function previousStep() {
		if (step === 3) step = 2;
		else if (step === 2) step = 1;
	}

	onMount(() => {
		if (!onboardingCompleted && localStorage.getItem(welcomeKey) !== "true") {
			open = true;
		}
	});
</script>

<Dialog.Root
	{open}
	onOpenChange={(nextOpen) => {
		if (!nextOpen) dismiss();
	}}
>
	<Dialog.Content class="w-[calc(100vw-2rem)] sm:max-w-sm bg-background border border-border">
		<Dialog.Header>
			<Dialog.Title class="uppercase tracking-wider">Welcome to TablatureDB</Dialog.Title>
			<Dialog.Description class="font-sans">Step {step} of 3</Dialog.Description>
		</Dialog.Header>

		<form
			method="POST"
			action="?/completeOnboarding"
			onsubmit={() => (loading = true)}
			use:enhance={() => {
				return async ({ result, update }) => {
					loading = false;

					if (result.type === "success") {
						await update({ invalidateAll: true });
						localStorage.setItem(welcomeKey, "true");
						open = false;
						toast.success("Your setup has been saved");
					} else {
						await update({ reset: false });
						toast.error("Could not save your setup. Please try again.");
					}
				};
			}}
		>
			<input type="hidden" name="instrument" value={instrument} />
			<input type="hidden" name="tuningName" value={setupName} />
			<input type="hidden" name="notes" value={setupNotes} />

			<div aria-live="polite" class="min-h-64 space-y-5">
				{#if step === 1}
					<div>
						<img
							src="/add-tab.png"
							alt="screenshot of add a tab button"
							class="w-[75%] mx-auto mb-6"
						/>
						<div class="flex flex-col">
							<h3 class="uppercase tracking-wider">Adding a tab</h3>
							<p class="font-sans text-sm text-muted-foreground">
								Use the Add a Tab button in the sidebar to save a song to your library.
							</p>
						</div>
					</div>
				{:else if step === 2}
					<div>
						<img
							src="/edit-tuning.png"
							alt="screenshot of editing a tuning"
							class="w-[75%] mx-auto mb-6"
						/>

						<div class="flex flex-col">
							<h3 class="uppercase tracking-widest">Editing your setup</h3>
							<p class="font-sans text-sm text-muted-foreground">
								You can manage your instruments and tunings any time in <span class="text-primary"
									>Your setup</span
								>.
							</p>
						</div>
					</div>
				{:else}
					<div class="space-y-4">
						<p class="font-sans text-sm text-muted-foreground">
							Choose your instrument. We’ll start with its standard tuning, which you can customize.
						</p>

						<div class="space-y-2">
							<label for="welcome-instrument" class="text-xs uppercase tracking-wider"
								>Instrument</label
							>
							<select
								id="welcome-instrument"
								value={instrument}
								onchange={(event) => selectInstrument(event.currentTarget.value as InstrumentName)}
								class="h-10 w-full border border-border bg-background px-3 font-sans text-sm mt-1"
							>
								<option value="Guitar">Guitar</option>
								<option value="Bass">Bass</option>
							</select>
						</div>

						<label class="flex items-center gap-2 text-xs uppercase tracking-wider">
							<input type="checkbox" bind:checked={customizeSetup} />
							Customize this tuning
						</label>

						<div class="space-y-3">
							<div class="group">
								<label
									for="welcome-setup-name"
									class="text-xs uppercase tracking-wider group-has-disabled:opacity-40"
								>
									Tuning name
								</label>
								<input
									id="welcome-setup-name"
									bind:value={setupName}
									disabled={!customizeSetup}
									class="h-10 w-full border border-border bg-background px-3 font-sans text-sm mt-1 disabled:opacity-40 disabled:cursor-not-allowed"
								/>
							</div>

							<div class="group">
								<label
									for="welcome-setup-notes"
									class="text-xs uppercase tracking-wider group-has-disabled:opacity-40"
									>Notes</label
								>
								<input
									id="welcome-setup-notes"
									bind:value={setupNotes}
									disabled={!customizeSetup}
									class="h-10 w-full border border-border bg-background px-3 font-sans text-sm mt-1 disabled:opacity-40 disabled:cursor-not-allowed"
								/>
							</div>
						</div>
					</div>
				{/if}
			</div>
			<Dialog.Footer class="flex flex-row justify-between gap-3 mt-4">
				{#if step === 1}
					<Button variant="secondary" onclick={dismiss}>Skip for now</Button>
				{:else}
					<Button variant="secondary" onclick={previousStep}>Back</Button>
				{/if}

				{#if step === 3}
					<Button type="submit" variant="outline" disabled={loading}>
						{loading ? "Saving..." : "Finish"}
					</Button>
				{:else}
					<Button variant="outline" onclick={nextStep}>Next</Button>
				{/if}
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
