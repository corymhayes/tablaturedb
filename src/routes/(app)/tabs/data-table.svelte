<script lang="ts" generics="TData, TValue">
	import type { ResolvedPathname } from "$app/types";
	import { type ColumnDef, getCoreRowModel } from "@tanstack/table-core";
	import { createSvelteTable, FlexRender } from "$lib/components/ui/data-table/index.js";
	import * as Table from "$lib/components/ui/table/index.js";
	import { buttonVariants } from "$lib/components/ui/button";

	type DataTableProps<TData, TValue> = {
		columns: ColumnDef<TData, TValue>[];
		data: TData[];
		filterText?: string;
		emptyTitle?: string;
		emptyDescription?: string;
		emptyIcon?: string;
		emptyAction?: { label: string; href: ResolvedPathname };
	};

	let {
		data,
		columns,
		filterText = $bindable(""),
		emptyTitle,
		emptyDescription,
		emptyIcon,
		emptyAction
	}: DataTableProps<TData, TValue> = $props();

	const columnWidths: Record<string, string> = {
		favorite: "w-10",
		song: "w-[260px]",
		artist: "w-[220px]",
		instrument: "w-[150px]",
		tuning: "w-[150px]",
		actions: "w-20"
	};

	const table = createSvelteTable({
		get data() {
			return data;
		},
		get columns() {
			return columns;
		},
		getCoreRowModel: getCoreRowModel()
	});
</script>

<Table.Root class="table-fixed">
	<Table.Header>
		{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
			<Table.Row class="h-14">
				{#each headerGroup.headers as header (header.id)}
					<Table.Head
						colspan={header.colSpan}
						class={[
							"font-mono font-medium uppercase text-[16px]",
							columnWidths[header.id] ?? "",
							header.id === "favorite" ? "w-10 max-w-10 pl-4 pr-2" : ""
						]}
					>
						{#if !header.isPlaceholder}
							<FlexRender content={header.column.columnDef.header} context={header.getContext()} />
						{/if}
					</Table.Head>
				{/each}
			</Table.Row>
		{/each}
	</Table.Header>
	<Table.Body>
		{#each table.getRowModel().rows as row (row.id)}
			{@const link = (row.original as { link: string | null }).link}

			<Table.Row
				data-state={row.getIsSelected() && "selected"}
				class={["h-14 border-0", link ? "cursor-pointer hover:bg-muted/40" : ""]}
				role={link ? "link" : undefined}
				tabindex={link ? 0 : undefined}
				onclick={(event) => {
					const target = event.target as HTMLElement;

					if (target.closest("button, a, input, select, textarea, [role='button']")) return;

					if (link) {
						window.open(link, "_blank", "noopener,noreferrer");
					}
				}}
				onkeydown={(event) => {
					if (link && (event.key === "Enter" || event.key === " ")) {
						event.preventDefault();
						window.open(link, "_blank", "noopener,noreferrer");
					}
				}}
			>
				{#each row.getVisibleCells() as cell (cell.id)}
					<Table.Cell
						class={[
							"font-sans text-sm tracking-wider font-extralight",
							cell.column.id === "favorite" ? "w-10 max-w-10 pl-4 pr-2" : ""
						]}
						style={`${cell.column.id === "favorite" ? "border: hidden" : "border: 1px"}`}
					>
						<FlexRender content={cell.column.columnDef.cell} context={cell.getContext()} />
					</Table.Cell>
				{/each}
			</Table.Row>
		{:else}
			<Table.Row class="hover:bg-transparent">
				<Table.Cell colspan={columns.length} class="h-24 text-center">
					{#if data.length === 0}
						{#if filterText.trim()}
							<p>No tabs match "{filterText}". Try another search.</p>
						{:else}
							<div
								class="flex mt-10 w-full min-h-64 flex-col items-center justify-center border border-dashed border-border text-center mb-10 mr-8 gap-4"
							>
								<img src={emptyIcon} alt="" aria-hidden="true" class="size-8 opacity-50" />

								<h2 class="text-lg uppercase tracking-wider">{emptyTitle}</h2>

								{#if emptyDescription}
									<p class="max-w-md text-sm font-light text-muted-foreground">
										{emptyDescription}
									</p>
								{:else}
									<p class="max-w-md text-sm font-light text-muted-foreground">
										Click <span class="text-primary uppercase">add a tab</span> in the sidebar to get
										started.
									</p>
								{/if}

								{#if emptyAction}
									<a href={emptyAction.href} class={buttonVariants({ variant: "outline" })}>
										{emptyAction.label}
									</a>
								{/if}
							</div>
						{/if}
					{/if}
				</Table.Cell>
			</Table.Row>
		{/each}
	</Table.Body>
</Table.Root>
