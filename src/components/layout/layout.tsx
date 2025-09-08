import { Outlet } from 'react-router-dom'
import { Header } from './header'
import { Sidebar } from './sidebar'
import { AppProviders } from '@/components/providers/app-providers'
import { PermissionsProvider } from '@/lib/hooks/use-permissions'

export function Layout() {
	return (
		<AppProviders>
			<PermissionsProvider>
				<div className="min-h-screen bg-background font-sans antialiased">
					<Header />
					<div className="flex">
						<Sidebar />
						<main className="flex-1 p-6">
							<Outlet />
						</main>
					</div>
				</div>
			</PermissionsProvider>
		</AppProviders>
	)
}