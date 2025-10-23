import type { AccountRecovery, RecoveryCompletion, RecoveryRequest, RecoveryStatus, SecurityQuestion } from '@/types'

// Mock security questions
const mockSecurityQuestions: SecurityQuestion[] = [
	// Personal Questions
	{ id: 'personal-01', question: 'What is the name of your first pet?', category: 'personal' },
	{ id: 'personal-02', question: 'What city were you born in?', category: 'personal' },
	{ id: 'personal-03', question: "What is your mother's maiden name?", category: 'personal' },

	// Property Questions
	{ id: 'property-01', question: 'What was the first property ID you owned?', category: 'property' },
	{ id: 'property-02', question: 'In which month did you first visit Malee Beach?', category: 'property' },
	{ id: 'property-03', question: 'What color is the front door of your main property?', category: 'property' },

	// Service Questions
	{ id: 'service-01', question: 'What was the first service you subscribed to?', category: 'service' },
	{ id: 'service-02', question: 'Who was your first assigned property agent?', category: 'service' },
	{ id: 'service-03', question: 'What was your first work order about?', category: 'service' },
]

// Mock account recovery requests
const mockRecoveryRequests: AccountRecovery[] = [
	{
		id: 'recovery-001',
		userId: 'user-001',
		email: 'locked.user@example.com',
		recoveryMethod: 'security_questions',
		status: 'initiated',
		token: 'recovery-token-001',
		securityQuestions: [
			{
				questionId: 'personal-01',
				question: 'What is the name of your first pet?',
				answer: 'hashed_answer_1', // In real app, this would be hashed
			},
			{
				questionId: 'property-01',
				question: 'What was the first property ID you owned?',
				answer: 'hashed_answer_2',
			},
		],
		requestReason: 'Lost access to all authentication methods after phone replacement',
		ipAddress: '192.168.1.100',
		userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
		expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
		createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
	},
	{
		id: 'recovery-002',
		userId: 'user-002',
		email: 'help.needed@example.com',
		recoveryMethod: 'admin_approval',
		status: 'pending_approval',
		token: 'recovery-token-002',
		requestReason: 'Device stolen with all authentication methods',
		ipAddress: '192.168.1.101',
		userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15',
		expiresAt: new Date(Date.now() + 22 * 60 * 60 * 1000), // 22 hours remaining
		createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
	},
]

// Storage keys
const RECOVERY_REQUESTS_KEY = 'malee-recovery-requests'
const RECOVERY_AUDIT_KEY = 'malee-recovery-audit'

function getStoredRecoveryRequests(): AccountRecovery[] {
	try {
		const stored = localStorage.getItem(RECOVERY_REQUESTS_KEY)
		if (stored) {
			const parsed = JSON.parse(stored)
			return parsed.map(
				(
					req: AccountRecovery & { expiresAt: string; createdAt: string; approvedAt?: string; completedAt?: string },
				) => ({
					...req,
					expiresAt: new Date(req.expiresAt),
					createdAt: new Date(req.createdAt),
					approvedAt: req.approvedAt ? new Date(req.approvedAt) : undefined,
					completedAt: req.completedAt ? new Date(req.completedAt) : undefined,
				}),
			)
		}
		return mockRecoveryRequests
	} catch {
		return mockRecoveryRequests
	}
}

function storeRecoveryRequests(requests: AccountRecovery[]) {
	try {
		localStorage.setItem(RECOVERY_REQUESTS_KEY, JSON.stringify(requests))
	} catch (error) {
		console.error('Failed to store recovery requests:', error)
	}
}

function generateRecoveryToken(): string {
	return 'recovery-' + Math.random().toString(36).substr(2, 16) + Date.now().toString(36)
}

function logRecoveryAction(action: string, details: Record<string, unknown>) {
	try {
		const audit = JSON.parse(localStorage.getItem(RECOVERY_AUDIT_KEY) || '[]')
		audit.push({
			timestamp: new Date().toISOString(),
			action,
			details,
			ipAddress: '192.168.1.100', // Mock IP
			userAgent: navigator.userAgent,
		})
		localStorage.setItem(RECOVERY_AUDIT_KEY, JSON.stringify(audit.slice(-100))) // Keep last 100 entries
	} catch (error) {
		console.error('Failed to log recovery action:', error)
	}
}

// Simple hash function for demo (in production, use proper hashing)
function simpleHash(text: string): string {
	let hash = 0
	for (let i = 0; i < text.length; i++) {
		const char = text.charCodeAt(i)
		hash = (hash << 5) - hash + char
		hash = hash & hash // Convert to 32bit integer
	}
	return hash.toString()
}

export class AccountRecoveryAPI {
	// Get available security questions
	static async getSecurityQuestions(): Promise<SecurityQuestion[]> {
		await new Promise(resolve => setTimeout(resolve, 200))
		return mockSecurityQuestions
	}

	// Initiate account recovery
	static async initiateRecovery(request: RecoveryRequest): Promise<{
		success: boolean
		recoveryId?: string
		message: string
	}> {
		await new Promise(resolve => setTimeout(resolve, 800))

		const requests = getStoredRecoveryRequests()

		// Check if there's already a pending recovery for this email
		const existingRequest = requests.find(
			req => req.email === request.email && ['initiated', 'pending_approval', 'approved'].includes(req.status),
		)

		if (existingRequest) {
			return {
				success: false,
				message: 'A recovery request is already pending for this email address',
			}
		}

		const now = new Date()
		const recovery: AccountRecovery = {
			id: 'recovery-' + Date.now(),
			userId: 'user-' + Date.now(), // In real app, look up user by email
			email: request.email,
			recoveryMethod: request.recoveryMethod,
			status: request.recoveryMethod === 'security_questions' ? 'initiated' : 'pending_approval',
			token: generateRecoveryToken(),
			requestReason: request.reason,
			ipAddress: '192.168.1.100', // Mock IP
			userAgent: navigator.userAgent,
			expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000), // 24 hours
			createdAt: now,
		}

		if (request.recoveryMethod === 'security_questions' && request.securityAnswers) {
			// Hash the answers and store with questions
			recovery.securityQuestions = request.securityAnswers.map(answer => {
				const question = mockSecurityQuestions.find(q => q.id === answer.questionId)
				return {
					questionId: answer.questionId,
					question: question?.question || 'Unknown question',
					answer: simpleHash(answer.answer.toLowerCase().trim()),
				}
			})
		}

		requests.push(recovery)
		storeRecoveryRequests(requests)

		logRecoveryAction('recovery_initiated', {
			recoveryId: recovery.id,
			email: request.email,
			method: request.recoveryMethod,
		})

		console.log(`🔐 Account recovery initiated for ${request.email}`)
		console.log(`🔗 Recovery link: /account/recovery/${recovery.token}`)

		return {
			success: true,
			recoveryId: recovery.id,
			message:
				request.recoveryMethod === 'security_questions'
					? 'Recovery request submitted. Check your email for the recovery link.'
					: 'Recovery request submitted for admin approval. You will receive an email when approved.',
		}
	}

	// Get recovery request by token
	static async getRecoveryByToken(token: string): Promise<AccountRecovery | null> {
		await new Promise(resolve => setTimeout(resolve, 300))

		const requests = getStoredRecoveryRequests()
		const recovery = requests.find(req => req.token === token)

		if (!recovery) {
			return null
		}

		// Check if expired
		if (recovery.expiresAt < new Date()) {
			if (recovery.status !== 'expired') {
				recovery.status = 'expired'
				storeRecoveryRequests(requests)
			}
		}

		return recovery
	}

	// Verify security questions
	static async verifySecurityQuestions(
		token: string,
		answers: { questionId: string; answer: string }[],
	): Promise<{
		success: boolean
		message: string
	}> {
		await new Promise(resolve => setTimeout(resolve, 600))

		const requests = getStoredRecoveryRequests()
		const recovery = requests.find(req => req.token === token)

		if (!recovery) {
			return { success: false, message: 'Invalid recovery token' }
		}

		if (recovery.status !== 'initiated') {
			return { success: false, message: 'Recovery request is no longer valid' }
		}

		if (recovery.expiresAt < new Date()) {
			recovery.status = 'expired'
			storeRecoveryRequests(requests)
			return { success: false, message: 'Recovery request has expired' }
		}

		if (!recovery.securityQuestions) {
			return { success: false, message: 'No security questions found for this recovery' }
		}

		// Verify answers
		const correctAnswers = recovery.securityQuestions.length
		let matchingAnswers = 0

		for (const answer of answers) {
			const storedQuestion = recovery.securityQuestions.find(q => q.questionId === answer.questionId)
			if (storedQuestion && storedQuestion.answer === simpleHash(answer.answer.toLowerCase().trim())) {
				matchingAnswers++
			}
		}

		// Require all answers to be correct
		if (matchingAnswers === correctAnswers) {
			recovery.status = 'approved'
			recovery.approvedAt = new Date()
			storeRecoveryRequests(requests)

			logRecoveryAction('security_questions_verified', {
				recoveryId: recovery.id,
				email: recovery.email,
			})

			return {
				success: true,
				message: 'Security questions verified successfully. You can now set up new authentication.',
			}
		} else {
			logRecoveryAction('security_questions_failed', {
				recoveryId: recovery.id,
				email: recovery.email,
				correctAnswers: matchingAnswers,
				totalAnswers: correctAnswers,
			})

			return {
				success: false,
				message: 'Security question answers are incorrect. Please try again.',
			}
		}
	}

	// Complete recovery (set up new authentication)
	static async completeRecovery(completion: RecoveryCompletion): Promise<{
		success: boolean
		message: string
	}> {
		await new Promise(resolve => setTimeout(resolve, 1000))

		const requests = getStoredRecoveryRequests()
		const recovery = requests.find(req => req.token === completion.token)

		if (!recovery) {
			return { success: false, message: 'Invalid recovery token' }
		}

		if (recovery.status !== 'approved') {
			return { success: false, message: 'Recovery has not been approved yet' }
		}

		if (recovery.expiresAt < new Date()) {
			recovery.status = 'expired'
			storeRecoveryRequests(requests)
			return { success: false, message: 'Recovery request has expired' }
		}

		// In real app, this would:
		// 1. Revoke all existing authentication methods
		// 2. Create new authentication method
		// 3. Update user account

		recovery.status = 'completed'
		recovery.completedAt = new Date()
		storeRecoveryRequests(requests)

		logRecoveryAction('recovery_completed', {
			recoveryId: recovery.id,
			email: recovery.email,
			newAuthMethod: completion.newAuthMethod.type,
		})

		console.log(`✅ Account recovery completed for ${recovery.email}`)
		console.log(`🔐 New authentication method: ${completion.newAuthMethod.type}`)
		console.log(`🗑️ All previous authentication methods revoked`)

		return {
			success: true,
			message: 'Account recovery completed successfully. You can now sign in with your new authentication method.',
		}
	}

	// Admin functions
	static async getAllRecoveryRequests(): Promise<AccountRecovery[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		const requests = getStoredRecoveryRequests()

		// Update expired requests
		const now = new Date()
		const updatedRequests = requests.map(req => {
			if (['initiated', 'pending_approval', 'approved'].includes(req.status) && req.expiresAt < now) {
				return { ...req, status: 'expired' as RecoveryStatus }
			}
			return req
		})

		storeRecoveryRequests(updatedRequests)
		return updatedRequests.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
	}

	static async approveRecovery(recoveryId: string, adminNotes?: string): Promise<boolean> {
		await new Promise(resolve => setTimeout(resolve, 400))

		const requests = getStoredRecoveryRequests()
		const recovery = requests.find(req => req.id === recoveryId)

		if (!recovery || recovery.status !== 'pending_approval') {
			return false
		}

		recovery.status = 'approved'
		recovery.approvedAt = new Date()
		recovery.approvedBy = 'current-admin-id' // In real app, get from auth context
		if (adminNotes) {
			recovery.adminNotes = adminNotes
		}

		storeRecoveryRequests(requests)

		logRecoveryAction('recovery_approved', {
			recoveryId: recovery.id,
			email: recovery.email,
			approvedBy: recovery.approvedBy,
			adminNotes,
		})

		console.log(`✅ Recovery approved for ${recovery.email}`)
		return true
	}

	static async rejectRecovery(recoveryId: string, adminNotes: string): Promise<boolean> {
		await new Promise(resolve => setTimeout(resolve, 400))

		const requests = getStoredRecoveryRequests()
		const recovery = requests.find(req => req.id === recoveryId)

		if (!recovery || recovery.status !== 'pending_approval') {
			return false
		}

		recovery.status = 'rejected'
		recovery.adminNotes = adminNotes

		storeRecoveryRequests(requests)

		logRecoveryAction('recovery_rejected', {
			recoveryId: recovery.id,
			email: recovery.email,
			adminNotes,
		})

		console.log(`❌ Recovery rejected for ${recovery.email}`)
		return true
	}

	// Get recovery audit log
	static async getRecoveryAuditLog(): Promise<
		Array<{
			timestamp: string
			action: string
			details: Record<string, unknown>
			ipAddress: string
			userAgent: string
		}>
	> {
		await new Promise(resolve => setTimeout(resolve, 200))

		try {
			const audit = JSON.parse(localStorage.getItem(RECOVERY_AUDIT_KEY) || '[]')
			return audit.reverse() // Most recent first
		} catch {
			return []
		}
	}
}
