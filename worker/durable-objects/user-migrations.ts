/**
 * User Durable Object Migrations
 */

import { createMigration, type Migration } from './base-migration'

export const USER_CURRENT_VERSION = 1

export const userMigrations: Migration[] = [
	createMigration(1, 'Initial User schema setup', async (storage) => {
		/**
		 * STORAGE SCHEMA V1
		 * ──────────────────────────────────────────
		 * user:profile → { id, email, name, phone, ... } (JSON blob)
		 *
		 * user:unit-access → [
		 *   { unitId, areaId, accessType, startDate, endDate },
		 *   ...
		 * ] (JSON array)
		 *
		 * user:team-memberships → [
		 *   { teamId, teamName, role, joinedAt },
		 *   ...
		 * ] (JSON array)
		 *
		 * user:preferences → { language, notifications, ... } (JSON blob)
		 *
		 * user:sessions → [
		 *   { sessionId, token, expiresAt, createdAt },
		 *   ...
		 * ] (JSON array)
		 */

		// Initialize empty collections for new User instances
		await storage.put('user:unit-access', [])
		await storage.put('user:team-memberships', [])
		await storage.put('user:sessions', [])

		// Default preferences
		await storage.put('user:preferences', {
			language: 'en',
			notifications: {
				email: true,
				push: true,
			},
			timezone: 'UTC',
		})

		// user:profile is set when User is first created via initialize()
	}),
]
