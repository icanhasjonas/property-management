'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
	User, 
	Phone, 
	Mail, 
	AlertTriangle,
	Eye,
	EyeOff,
	Shield,
	Contact
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface PropertyOwner {
	id: string
	name: string
	phone: string
	email: string
	emergencyContact: {
		name: string
		phone: string
		relationship: string
	}
}

interface PropertyOwnerInfoProps {
	owner: PropertyOwner
	propertyId: string
}

import { useCanViewOwnerInfo } from '@/lib/hooks/use-permissions'

export function PropertyOwnerInfo({ owner, propertyId }: PropertyOwnerInfoProps) {
	const [showSensitiveInfo, setShowSensitiveInfo] = useState(false)
	const hasOwnerInfoPermission = useCanViewOwnerInfo(propertyId)

	// Mask sensitive information
	const maskPhone = (phone: string) => {
		const cleaned = phone.replace(/\D/g, '')
		if (cleaned.length >= 4) {
			return phone.replace(/\d(?=\d{4})/g, '*')
		}
		return '****'
	}

	const maskEmail = (email: string) => {
		const [local, domain] = email.split('@')
		if (local && domain) {
			const maskedLocal = local.length > 2 
				? local.charAt(0) + '*'.repeat(local.length - 2) + local.charAt(local.length - 1)
				: '**'
			return `${maskedLocal}@${domain}`
		}
		return '***@***.com'
	}

	if (!hasOwnerInfoPermission) {
		return (
			<Card>
				<CardContent className="flex items-center justify-center py-12">
					<div className="text-center">
						<Shield className="w-12 h-12 text-amber-500 mx-auto mb-4" />
						<h3 className="text-lg font-semibold mb-2">Access Restricted</h3>
						<p className="text-muted-foreground mb-4">
							You don't have permission to view owner information for this property.
						</p>
						<Badge variant="outline">
							Contact administrator for access
						</Badge>
					</div>
				</CardContent>
			</Card>
		)
	}

	return (
		<div className="space-y-6">
			{/* Privacy Notice */}
			<Card className="border-amber-200 bg-amber-50">
				<CardContent className="pt-6">
					<div className="flex items-start space-x-3">
						<AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
						<div>
							<p className="text-sm font-medium text-amber-800">
								Sensitive Information
							</p>
							<p className="text-xs text-amber-700 mt-1">
								Owner contact information is confidential and should only be used for property-related matters.
							</p>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Owner Information */}
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center space-x-2">
							<User className="w-5 h-5" />
							<span>Property Owner</span>
						</CardTitle>
						<Button
							variant="outline"
							size="sm"
							onClick={() => setShowSensitiveInfo(!showSensitiveInfo)}
						>
							{showSensitiveInfo ? (
								<>
									<EyeOff className="w-4 h-4 mr-2" />
									Hide Details
								</>
							) : (
								<>
									<Eye className="w-4 h-4 mr-2" />
									Show Details
								</>
							)}
						</Button>
					</div>
				</CardHeader>
				<CardContent className="space-y-4">
					{/* Owner Name */}
					<div>
						<p className="text-sm font-medium mb-1">Full Name</p>
						<p className="text-lg font-semibold">{owner.name}</p>
					</div>

					{/* Contact Information */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<p className="text-sm font-medium mb-2">Phone Number</p>
							<div className="flex items-center space-x-2">
								<Phone className="w-4 h-4 text-muted-foreground" />
								<span className={cn(
									"font-mono text-sm",
									!showSensitiveInfo && "select-none"
								)}>
									{showSensitiveInfo ? owner.phone : maskPhone(owner.phone)}
								</span>
							</div>
						</div>

						<div>
							<p className="text-sm font-medium mb-2">Email Address</p>
							<div className="flex items-center space-x-2">
								<Mail className="w-4 h-4 text-muted-foreground" />
								<span className={cn(
									"text-sm",
									!showSensitiveInfo && "select-none"
								)}>
									{showSensitiveInfo ? owner.email : maskEmail(owner.email)}
								</span>
							</div>
						</div>
					</div>

					{/* Actions */}
					{showSensitiveInfo && (
						<div className="flex flex-wrap gap-2 pt-2">
							<Button variant="outline" size="sm">
								<Phone className="w-4 h-4 mr-2" />
								Call Owner
							</Button>
							<Button variant="outline" size="sm">
								<Mail className="w-4 h-4 mr-2" />
								Send Email
							</Button>
						</div>
					)}
				</CardContent>
			</Card>

			{/* Emergency Contact */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center space-x-2">
						<Contact className="w-5 h-5" />
						<span>Emergency Contact</span>
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div>
						<p className="text-sm font-medium mb-1">Contact Person</p>
						<p className="font-semibold">{owner.emergencyContact.name}</p>
						<Badge variant="secondary" className="mt-1">
							{owner.emergencyContact.relationship}
						</Badge>
					</div>

					<div>
						<p className="text-sm font-medium mb-2">Phone Number</p>
						<div className="flex items-center space-x-2">
							<Phone className="w-4 h-4 text-muted-foreground" />
							<span className={cn(
								"font-mono text-sm",
								!showSensitiveInfo && "select-none"
							)}>
								{showSensitiveInfo 
									? owner.emergencyContact.phone 
									: maskPhone(owner.emergencyContact.phone)
								}
							</span>
						</div>
					</div>

					{/* Emergency Actions */}
					{showSensitiveInfo && (
						<div className="pt-2">
							<Button variant="outline" size="sm" className="border-red-200 text-red-700 hover:bg-red-50">
								<Phone className="w-4 h-4 mr-2" />
								Emergency Call
							</Button>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	)
}