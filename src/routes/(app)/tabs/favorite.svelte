<script lang="ts">
	let { id, isFavorite }: { id: string; isFavorite?: boolean } = $props();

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
				await fetch(window.location.href, {
					headers: { "x-sveltekit-load": "true" }
				}).catch(() => {});

				window.location.reload();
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
		class="size-4 translate-y-0.5"
	/>
</button>
