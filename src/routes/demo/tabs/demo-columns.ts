import type { ColumnDef } from "@tanstack/table-core";
import type { Tab } from "../../(app)/tabs/columns";
import { renderComponent } from "$lib/components/ui/data-table";
import DemoFavorite from "./demo-favorite.svelte";
import DemoTableActions from "./demo-table-actions.svelte";

export const demoColumns: ColumnDef<Tab>[] = [
	{
		id: "favorite",
		cell: ({ row }) => {
			return renderComponent(DemoFavorite, {
				isFavorite: row.original.isFavorite
			});
		}
	},
	{
		accessorKey: "song",
		header: "Song"
	},
	{
		accessorKey: "artist",
		header: "Artist",
		cell: ({ cell }) => {
			return cell.getValue() ?? "";
		}
	},
	{
		accessorKey: "instrument",
		header: "Instrument",
		cell: ({ cell }) => {
			return cell.getValue() ?? "";
		}
	},
	{
		accessorKey: "tuning",
		header: "Tuning",
		cell: ({ cell }) => {
			return cell.getValue() ?? "";
		}
	},
	{
		id: "actions",
		cell: ({ row }) => {
			return renderComponent(DemoTableActions, { id: row.original.id, tab: row.original });
		}
	}
];
