/**
 * Global Durable Object Migrations
 *
 * The Global DO serves as the central index/registry for all other DOs.
 * It maintains fast lookup indexes for authentication, search, and discovery.
 */

import { createMigration, type Migration } from './base-migration'

export const GLOBAL_CURRENT_VERSION = 1

export const globalMigrations: Migration[] = [
	createMigration(1, 'Initial Global index schema setup', async (storage) => {
		/**
		 * STORAGE SCHEMA V1
		 * ──────────────────────────────────────────
		 * === USER INDEXES ===
		 * global:users:by-email:{email} → {
		 *   userId, email, name, status, role,
		 *   hasPasskey, lastLogin, createdAt, lastUpdated
		 * }
		 *
		 * global:users:by-credential:{credentialId} → {
		 *   userId, email, credentialType
		 * }
		 *
		 * global:users:list → [userId1, userId2, ...]
		 *
		 * global:users:search-index → [
		 *   { userId, email, name, role, searchTerms },
		 *   ...
		 * ]
		 *
		 * === AREA INDEXES ===
		 * global:areas:by-id:{areaId} → {
		 *   areaId, name, type, unitCount,
		 *   managementTeamId, createdAt, lastUpdated
		 * }
		 *
		 * global:areas:list → [areaId1, areaId2, ...]
		 *
		 * global:areas:search-index → [
		 *   { areaId, name, type, searchTerms },
		 *   ...
		 * ]
		 *
		 * === MANAGEMENT TEAM INDEXES ===
		 * global:teams:by-id:{teamId} → {
		 *   teamId, name, areaIds, memberCount,
		 *   createdAt, lastUpdated
		 * }
		 *
		 * global:teams:list → [teamId1, teamId2, ...]
		 *
		 * === RATE LIMITING ===
		 * global:token-refresh:{userId} → {
		 *   lastRefresh: Date,
		 *   count: number,
		 *   windowStart: Date
		 * }
		 */

		// Initialize empty indexes
		await storage.put('global:users:list', [])
		await storage.put('global:users:search-index', [])
		await storage.put('global:areas:list', [])
		await storage.put('global:areas:search-index', [])
		await storage.put('global:teams:list', [])
	}),
]
