import PropertyDetailsPage from '@/components/pages/property-details-page'

interface PropertyPageProps {
	params: Promise<{ id: string }>
}

// Generate static paths for known properties
export async function generateStaticParams() {
	// Known property IDs from mock data  
	const knownPropertyIds = ['E9', 'A12', 'R5']
	
	return knownPropertyIds.map((id) => ({
		id: id
	}))
}

export default async function PropertyPage({ params }: PropertyPageProps) {
	const { id } = await params
	return <PropertyDetailsPage propertyId={id} />
}