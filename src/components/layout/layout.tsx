import { Outlet } from 'react-router-dom'
import { Header } from './header'
import { Sidebar } from './sidebar'
import { AppProviders } from '@/components/providers/app-providers'
import { PermissionsProvider } from '@/lib/hooks/use-permissions'
import { CommandPaletteProvider } from '@/components/navigation/command-palette'

export function Layout() {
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
					</div>
				</CommandPaletteProvider>
			</PermissionsProvider>
		</AppProviders>
	)
}