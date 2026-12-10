<script lang="ts">
	import { getContext } from "svelte";
	import { toast } from "svelte-sonner";

	import { Button } from "$lib/components/ui/button";
	import { Input } from "$lib/components/ui/input";
	import { Label } from "$lib/components/ui/label";
	import {
		DEMO_SETTINGS_CONTEXT,
		type DemoSettingsState
	} from "$lib/types/demo-settings";

	const demoSettings = getContext<DemoSettingsState>(DEMO_SETTINGS_CONTEXT);

	let newEmail = $state("");
	let emailPassword = $state("");
	let currentPassword = $state("");
	let newPassword = $state("");
	let confirmPassword = $state("");

	function updateEmail(event: SubmitEvent) {
		event.preventDefault();

		if (!newEmail.trim() || !emailPassword) {
			toast.error("Enter an email and password to preview this change.");
			return;
		}

		demoSettings.currentEmail = newEmail.trim();
		newEmail = "";
		emailPassword = "";
		toast.success("Demo email updated for this session.");
	}

	function updatePassword(event: SubmitEvent) {
		event.preventDefault();

		if (!currentPassword || newPassword.length < 8) {
			toast.error("Enter the current password and a new password with at least 8 characters.");
			return;
		}

		if (newPassword !== confirmPassword) {
			toast.error("The new passwords do not match.");
			return;
		}

		currentPassword = "";
		newPassword = "";
		confirmPassword = "";
		toast.success("Password updated in the demo preview.");
	}
</script>

<section class="flex max-w-xl flex-col gap-4">
	<h2 class="font-mono text-md font-light uppercase tracking-widest">Account Settings</h2>

	<div class="mt-6">
		<h3 class="font-light uppercase tracking-widest text-sm text-primary">Change email</h3>
	</div>

	<div class="flex flex-col mb-4">
		<span class="text-xs uppercase tracking-widest text-white/50">Current email</span>
		<span class="font-sans text-sm">{demoSettings.currentEmail}</span>
	</div>

	<form class="flex flex-col gap-2 sm:w-100" onsubmit={updateEmail}>
		<div class="space-y-1.5 flex flex-col gap-2">
			<Label for="demo-new-email">New email</Label>
			<Input
				id="demo-new-email"
				type="email"
				autocomplete="email"
				class="font-sans"
				bind:value={newEmail}
				required
			/>
		</div>

		<div class="space-y-1.5 flex flex-col gap-2">
			<Label for="demo-email-password">Password</Label>
			<Input
				id="demo-email-password"
				type="password"
				autocomplete="current-password"
				class="font-sans"
				bind:value={emailPassword}
				required
			/>
		</div>

		<Button type="submit" variant="outline" class="w-fit mt-4">Update email</Button>
	</form>

	<div class="w-full h-px bg-border my-6"></div>

	<h3 class="font-light uppercase tracking-widest text-sm text-primary">Change password</h3>

	<form class="flex flex-col gap-2 sm:w-100" onsubmit={updatePassword}>
		<div class="space-y-1.5 flex flex-col gap-2">
			<Label for="demo-current-password">Current password</Label>
			<Input
				id="demo-current-password"
				type="password"
				autocomplete="current-password"
				class="font-sans"
				bind:value={currentPassword}
				required
			/>
		</div>
		<div class="space-y-1.5 flex flex-col gap-2">
			<Label for="demo-new-password">New password</Label>
			<Input
				id="demo-new-password"
				type="password"
				autocomplete="new-password"
				class="font-sans"
				bind:value={newPassword}
			minlength={8}
				required
			/>
		</div>
		<div class="space-y-1.5 flex flex-col gap-2">
			<Label for="demo-confirm-password">Confirm password</Label>
			<Input
				id="demo-confirm-password"
				type="password"
				autocomplete="new-password"
				class="font-sans"
				bind:value={confirmPassword}
			minlength={8}
				required
			/>
		</div>

		<Button type="submit" variant="outline" class="w-fit mt-4">Update password</Button>
	</form>
</section>
