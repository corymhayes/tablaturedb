<script lang="ts">
	import { invalidateAll } from "$app/navigation";
	let {
		id,
		isFavorite,
		iconClass = "translate-y-0.5"
	}: { id: string; isFavorite?: boolean; iconClass?: string } = $props();

	let loading = $state(false);

	async function toggleFavorite(event: MouseEvent) {
		event.stopPropagation();

		if (loading) return;
		loading = true;

		try {
			const formData = new FormData();
			formData.set("id", id);

			const response = await fetch("?/toggleFavorite", {
				method: "POST",
				body: formData
			});

			if (response.ok) {
				await invalidateAll();
			}
		} finally {
			loading = false;
		}
	}
</script>

<button
	type="button"
	class="cursor-pointer disabled:cursor-wait disabled:opacity-50"
	aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
	disabled={loading}
	onclick={toggleFavorite}
>
	<img
		src={isFavorite ? "/heart-active.svg" : "/heart.svg"}
		alt=""
		aria-hidden="true"
		class={`size-4 ${iconClass}`}
	/>
</button>
