import { useMemo } from 'react'
import {
	useReactTable,
	getCoreRowModel,
	getSortedRowModel,
	getFilteredRowModel,
	flexRender,
	createColumnHelper,
	type SortingState,
	type ColumnFiltersState,
} from '@tanstack/react-table'
import { useState } from 'react'
import { Project } from '@/types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import { ArrowUpDown, Building2, Users, FileText, MoreVertical } from 'lucide-react'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface ProjectTableViewProps {
	projects: Project[]
	onProjectClick?: (project: Project) => void
	onProjectEdit?: (project: Project) => void
	onProjectDelete?: (project: Project) => void
}

const columnHelper = createColumnHelper<Project>()

export function ProjectTableView({
	projects,
	onProjectClick,
	onProjectEdit,
	onProjectDelete,
}: ProjectTableViewProps) {
	const [sorting, setSorting] = useState<SortingState>([])
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

	const columns = useMemo(
		() => [
			columnHelper.accessor('title', {
				header: ({ column }) => {
					return (
						<Button
							variant="ghost"
							onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
							className="hover:bg-transparent p-0"
						>
							Title
							<ArrowUpDown className="ml-2 h-4 w-4" />
						</Button>
					)
				},
				cell: ({ row }) => {
					const project = row.original
					return (
						<div className="flex flex-col gap-1">
							<button
								onClick={() => onProjectClick?.(project)}
								className="font-medium text-left hover:underline"
							>
								{project.title}
							</button>
							{project.description && (
								<p className="text-xs text-muted-foreground line-clamp-1">
									{project.description}
								</p>
							)}
						</div>
					)
				},
			}),
			columnHelper.accessor('propertyId', {
				header: 'Property',
				cell: ({ getValue }) => {
					const propertyId = getValue()
					if (!propertyId) return <span className="text-muted-foreground">Standalone</span>
					return (
						<div className="flex items-center gap-1">
							<Building2 className="h-3 w-3 text-muted-foreground" />
							<span>{propertyId}</span>
						</div>
					)
				},
			}),
			columnHelper.accessor('status', {
				header: ({ column }) => {
					return (
						<Button
							variant="ghost"
							onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
							className="hover:bg-transparent p-0"
						>
							Status
							<ArrowUpDown className="ml-2 h-4 w-4" />
						</Button>
					)
				},
				cell: ({ getValue }) => {
					const status = getValue()
					const statusConfig = {
						todo: { label: 'To Do', color: 'bg-slate-100 text-slate-800' },
						in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
						checking: { label: 'Checking', color: 'bg-yellow-100 text-yellow-800' },
						completed: { label: 'Completed', color: 'bg-green-100 text-green-800' },
					}
					const config = statusConfig[status]
					return (
						<Badge variant="outline" className={cn('font-medium', config.color)}>
							{config.label}
						</Badge>
					)
				},
			}),
			columnHelper.accessor('priority', {
				header: ({ column }) => {
					return (
						<Button
							variant="ghost"
							onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
							className="hover:bg-transparent p-0"
						>
							Priority
							<ArrowUpDown className="ml-2 h-4 w-4" />
						</Button>
					)
				},
				cell: ({ getValue }) => {
					const priority = getValue()
					const priorityConfig = {
						low: { label: 'Low', color: 'bg-gray-100 text-gray-800' },
						medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
						high: { label: 'High', color: 'bg-orange-100 text-orange-800' },
						urgent: { label: 'Urgent', color: 'bg-red-100 text-red-800' },
					}
					const config = priorityConfig[priority]
					return (
						<Badge variant="outline" className={cn('font-medium', config.color)}>
							{config.label}
						</Badge>
					)
				},
			}),
			columnHelper.accessor('participants', {
				header: 'Participants',
				cell: ({ getValue }) => {
					const participants = getValue()
					return (
						<div className="flex items-center gap-1">
							<Users className="h-3 w-3 text-muted-foreground" />
							<span className="text-sm">{participants.length}</span>
						</div>
					)
				},
			}),
			columnHelper.accessor('quotationIds', {
				header: 'Quotations',
				cell: ({ getValue }) => {
					const quotations = getValue()
					return (
						<div className="flex items-center gap-1">
							<FileText className="h-3 w-3 text-muted-foreground" />
							<span className="text-sm">{quotations.length}</span>
						</div>
					)
				},
			}),
			columnHelper.accessor('targetDate', {
				header: ({ column }) => {
					return (
						<Button
							variant="ghost"
							onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
							className="hover:bg-transparent p-0"
						>
							Target Date
							<ArrowUpDown className="ml-2 h-4 w-4" />
						</Button>
					)
				},
				cell: ({ getValue }) => {
					const date = getValue()
					if (!date) return <span className="text-muted-foreground">-</span>
					return <span className="text-sm">{new Date(date).toLocaleDateString()}</span>
				},
			}),
			columnHelper.accessor('estimatedCost', {
				header: ({ column }) => {
					return (
						<Button
							variant="ghost"
							onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
							className="hover:bg-transparent p-0"
						>
							Cost
							<ArrowUpDown className="ml-2 h-4 w-4" />
						</Button>
					)
				},
				cell: ({ row }) => {
					const { estimatedCost, actualCost, currency } = row.original
					if (!estimatedCost) return <span className="text-muted-foreground">-</span>
					return (
						<div className="flex flex-col gap-0.5">
							<span className="text-sm font-medium">
								{currency === 'THB' ? '฿' : currency}{estimatedCost.toLocaleString()}
							</span>
							{actualCost && actualCost !== estimatedCost && (
								<span className="text-xs text-orange-600">
									Actual: {currency === 'THB' ? '฿' : currency}{actualCost.toLocaleString()}
								</span>
							)}
						</div>
					)
				},
			}),
			columnHelper.display({
				id: 'actions',
				cell: ({ row }) => {
					const project = row.original
					return (
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="ghost" size="icon" className="h-8 w-8">
									<MoreVertical className="h-4 w-4" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								<DropdownMenuItem onClick={() => onProjectClick?.(project)}>
									View Details
								</DropdownMenuItem>
								<DropdownMenuItem onClick={() => onProjectEdit?.(project)}>
									Edit
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => onProjectDelete?.(project)}
									className="text-destructive"
								>
									Delete
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					)
				},
			}),
		],
		[onProjectClick, onProjectEdit, onProjectDelete]
	)

	const table = useReactTable({
		data: projects,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		state: {
			sorting,
			columnFilters,
		},
	})

	return (
		<div className="rounded-md border overflow-x-auto">
			<Table>
				<TableHeader>
					{table.getHeaderGroups().map((headerGroup) => (
						<TableRow key={headerGroup.id}>
							{headerGroup.headers.map((header) => (
								<TableHead key={header.id}>
									{header.isPlaceholder
										? null
										: flexRender(header.column.columnDef.header, header.getContext())}
								</TableHead>
							))}
						</TableRow>
					))}
				</TableHeader>
				<TableBody>
					{table.getRowModel().rows?.length ? (
						table.getRowModel().rows.map((row) => (
							<TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
								{row.getVisibleCells().map((cell) => (
									<TableCell key={cell.id}>
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</TableCell>
								))}
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={columns.length} className="h-24 text-center">
								No projects found.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	)
}
