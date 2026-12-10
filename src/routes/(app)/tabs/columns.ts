export type Tab = {
	id: string;
	song: string;
	artist: string | null;
	instrument: string | null;
	tuning: string | null;
	link: string | null;
	isFavorite: boolean;
};

import type { ColumnDef } from "@tanstack/table-core";

import { renderComponent } from "$lib/components/ui/data-table";

import DataTableActions from "./data-table-actions.svelte";
import Favorite from "./favorite.svelte";

export const columns: ColumnDef<Tab>[] = [
	{
		id: "favorite",
		cell: ({ row }) => {
			return renderComponent(Favorite, {
				id: row.original.id,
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
			return renderComponent(DataTableActions, { id: row.original.id, tab: row.original });
		}
	}
];
