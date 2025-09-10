import { UserInvitation, InvitationAcceptance, InvitationStatus, InvitationRole } from '@/types'

// Mock data for invitations
const mockInvitations: UserInvitation[] = [
	{
		id: 'inv-001',
		email: 'john.doe@example.com',
		role: 'owner',
		propertyIds: ['E9'],
		invitedBy: 'admin-001',
		message: 'Welcome to Malee Beach Community! You have been assigned as the owner of Villa E9.',
		status: 'sent',
		token: 'inv-token-001',
		expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
		sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
		createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
		updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
	},
	{
		id: 'inv-002',
		email: 'agent.smith@realty.com',
		role: 'agent',
		propertyIds: ['A123', 'B456'],
		invitedBy: 'admin-001',
		message: 'You have been assigned as an agent for properties A123 and B456.',
		status: 'accepted',
		token: 'inv-token-002',
		expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
		sentAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
		acceptedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
		createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
		updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
	},
	{
		id: 'inv-003',
		email: 'expired.user@example.com',
		role: 'family',
		propertyIds: ['C789'],
		invitedBy: 'admin-001',
		status: 'expired',
		token: 'inv-token-003',
		expiresAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago (expired)
		sentAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
		createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
		updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
	},
]

// Store invitations in localStorage for persistence
const STORAGE_KEY = 'malee-invitations'

function getStoredInvitations(): UserInvitation[] {
	try {
		const stored = localStorage.getItem(STORAGE_KEY)
		if (stored) {
			const parsed = JSON.parse(stored)
			// Convert date strings back to Date objects
			return parsed.map((inv: UserInvitation & { 
				expiresAt: string; 
				sentAt: string; 
				acceptedAt?: string; 
				createdAt: string; 
				updatedAt: string 
			}) => ({
				...inv,
				expiresAt: new Date(inv.expiresAt),
				sentAt: new Date(inv.sentAt),
				acceptedAt: inv.acceptedAt ? new Date(inv.acceptedAt) : undefined,
				createdAt: new Date(inv.createdAt),
				updatedAt: new Date(inv.updatedAt),
			}))
		}
		return mockInvitations
	} catch {
		return mockInvitations
	}
}

function storeInvitations(invitations: UserInvitation[]) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(invitations))
	} catch (error) {
		console.error('Failed to store invitations:', error)
	}
}

// Generate a secure random token
function generateInvitationToken(): string {
	return 'inv-' + Math.random().toString(36).substr(2, 16) + Date.now().toString(36)
}

export class InvitationsAPI {
	// Get all invitations (admin only)
	static async getAllInvitations(): Promise<UserInvitation[]> {
		await new Promise(resolve => setTimeout(resolve, 300)) // Simulate API delay
		const invitations = getStoredInvitations()
		
		// Update expired invitations
		const now = new Date()
		const updatedInvitations = invitations.map(inv => {
			if (inv.status === 'sent' && inv.expiresAt < now) {
				return { ...inv, status: 'expired' as InvitationStatus, updatedAt: now }
			}
			return inv
		})
		
		storeInvitations(updatedInvitations)
		return updatedInvitations
	}

	// Create a new invitation
	static async createInvitation(data: {
		email: string
		role: InvitationRole
		propertyIds: string[]
		message?: string
	}): Promise<UserInvitation> {
		await new Promise(resolve => setTimeout(resolve, 500)) // Simulate API delay
		
		const invitations = getStoredInvitations()
		
		// Check if there's already a pending invitation for this email
		const existingInvitation = invitations.find(
			inv => inv.email === data.email && inv.status === 'sent'
		)
		
		if (existingInvitation) {
			throw new Error('An active invitation already exists for this email address')
		}

		const now = new Date()
		const newInvitation: UserInvitation = {
			id: 'inv-' + Date.now(),
			email: data.email,
			role: data.role,
			propertyIds: data.propertyIds,
			invitedBy: 'current-user-id', // In real app, get from auth context
			message: data.message,
			status: 'sent',
			token: generateInvitationToken(),
			expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days
			sentAt: now,
			createdAt: now,
			updatedAt: now,
		}

		invitations.push(newInvitation)
		storeInvitations(invitations)

		// Simulate sending email (in real app, this would trigger an email service)
		console.log(`📧 Invitation email sent to ${data.email}`)
		console.log(`🔗 Invitation link: /invitation/accept/${newInvitation.token}`)

		return newInvitation
	}

	// Get invitation by token (for acceptance page)
	static async getInvitationByToken(token: string): Promise<UserInvitation | null> {
		await new Promise(resolve => setTimeout(resolve, 300))
		
		const invitations = getStoredInvitations()
		const invitation = invitations.find(inv => inv.token === token)
		
		if (!invitation) {
			return null
		}

		// Check if expired
		if (invitation.expiresAt < new Date()) {
			// Mark as expired if not already
			if (invitation.status === 'sent') {
				invitation.status = 'expired'
				invitation.updatedAt = new Date()
				storeInvitations(invitations)
			}
		}

		return invitation
	}

	// Accept invitation
	static async acceptInvitation(acceptance: InvitationAcceptance): Promise<{ 
		success: boolean; 
		userId?: string; 
		error?: string 
	}> {
		await new Promise(resolve => setTimeout(resolve, 800))
		
		const invitations = getStoredInvitations()
		const invitation = invitations.find(inv => inv.token === acceptance.token)
		
		if (!invitation) {
			return { success: false, error: 'Invalid invitation token' }
		}

		if (invitation.status !== 'sent') {
			return { 
				success: false, 
				error: invitation.status === 'expired' 
					? 'This invitation has expired' 
					: 'This invitation has already been used'
			}
		}

		if (invitation.expiresAt < new Date()) {
			invitation.status = 'expired'
			invitation.updatedAt = new Date()
			storeInvitations(invitations)
			return { success: false, error: 'This invitation has expired' }
		}

		// Mark invitation as accepted
		const now = new Date()
		invitation.status = 'accepted'
		invitation.acceptedAt = now
		invitation.updatedAt = now

		// In real app, create the user account here
		const newUserId = 'user-' + Date.now()
		
		storeInvitations(invitations)

		console.log(`✅ Invitation accepted for ${invitation.email}`)
		console.log(`👤 New user created with ID: ${newUserId}`)
		console.log(`🏠 Assigned properties: ${invitation.propertyIds.join(', ')}`)
		console.log(`👥 Role: ${invitation.role}`)

		return { success: true, userId: newUserId }
	}

	// Cancel invitation (admin only)
	static async cancelInvitation(invitationId: string): Promise<boolean> {
		await new Promise(resolve => setTimeout(resolve, 400))
		
		const invitations = getStoredInvitations()
		const invitation = invitations.find(inv => inv.id === invitationId)
		
		if (!invitation || invitation.status !== 'sent') {
			return false
		}

		invitation.status = 'cancelled'
		invitation.updatedAt = new Date()
		
		storeInvitations(invitations)
		return true
	}

	// Resend invitation (creates new token and extends expiry)
	static async resendInvitation(invitationId: string): Promise<UserInvitation | null> {
		await new Promise(resolve => setTimeout(resolve, 500))
		
		const invitations = getStoredInvitations()
		const invitation = invitations.find(inv => inv.id === invitationId)
		
		if (!invitation) {
			return null
		}

		// Reset invitation with new token and expiry
		const now = new Date()
		invitation.token = generateInvitationToken()
		invitation.expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
		invitation.status = 'sent'
		invitation.sentAt = now
		invitation.updatedAt = now

		storeInvitations(invitations)

		console.log(`📧 Invitation resent to ${invitation.email}`)
		console.log(`🔗 New invitation link: /invitation/accept/${invitation.token}`)

		return invitation
	}
}