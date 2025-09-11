import { Outlet, useParams } from 'react-router-dom'
import { useEffect } from 'react'
import { PageErrorBoundary } from '@/components/ui/error-boundary'
import { useProperties } from '@/lib/stores/app-store'

export function PropertyLayout() {
	const { id } = useParams<{ id: string }>()
	const { switchProperty } = useProperties()

	// Automatically set the selected property when navigating to a property route
	useEffect(() => {
		if (id) {
			switchProperty(id)
		}
	}, [id, switchProperty])

	return (
		<PageErrorBoundary>
			<Outlet />
		</PageErrorBoundary>
	)
}