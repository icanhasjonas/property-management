import { Outlet, useParams } from '@tanstack/react-router'
import { useEffect } from 'react'
import { PageErrorBoundary } from '@/components/ui/error-boundary'
import { useProperties } from '@/lib/stores/app-store'

export function PropertyLayout() {
	const params = useParams({ strict: false })
	const id = params.id as string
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
