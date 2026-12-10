<script lang="ts">
	let { isFavorite }: { isFavorite: boolean } = $props();
</script>

<img
	src={isFavorite ? "/heart-active.svg" : "/heart.svg"}
	alt={isFavorite ? "Favorite" : "Not a favorite"}
	class="size-4"
/>
