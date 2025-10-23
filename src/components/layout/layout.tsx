import { Outlet } from '@tanstack/react-router'
import { Header } from './header'
import { Sidebar } from './sidebar'
import { AppProviders } from '@/components/providers/app-providers'
import { PermissionsProvider } from '@/lib/hooks/use-permissions'
import { CommandPaletteProvider } from '@/components/navigation/command-palette'
import { GlobalWorkOrderDialog } from '@/components/work-orders/global-work-order-dialog'
import { useWorkOrderDialog } from '@/lib/stores/app-store'

export function Layout() {
	const { workOrderDialogOpen, workOrderDialogPropertyId, closeDialog } = useWorkOrderDialog()
	
	return (
		<AppProviders>
			<PermissionsProvider>
				<CommandPaletteProvider>
					<div className="min-h-screen bg-background font-sans antialiased">
						<Header />
						<div className="flex">
							<Sidebar />
							<main className="flex-1 p-6">
								<Outlet />
							</main>
						</div>
						
						{/* Global Work Order Dialog */}
						<GlobalWorkOrderDialog
							isOpen={workOrderDialogOpen}
							onClose={closeDialog}
							defaultPropertyId={workOrderDialogPropertyId || undefined}
						/>
					</div>
				</CommandPaletteProvider>
			</PermissionsProvider>
		</AppProviders>
	)
}