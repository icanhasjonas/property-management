/**
 * ManagementTeam Durable Object Migrations
 */

import { createMigration, type Migration } from './base-migration'

export const MANAGEMENT_TEAM_CURRENT_VERSION = 1

export const managementTeamMigrations: Migration[] = [
	createMigration(1, 'Initial ManagementTeam schema setup', async (storage) => {
		/**
		 * STORAGE SCHEMA V1
		 * ──────────────────────────────────────────
		 * team:metadata → { id, name, companyInfo, ... } (JSON blob)
		 *
		 * team:members → [
		 *   { userId, userName, role, permissions, joinedAt },
		 *   ...
		 * ] (JSON array)
		 *
		 * team:areas → [areaId1, areaId2, ...] (JSON array)
		 *
		 * team:vendor-relationships → [
		 *   { vendorId, category, rating, contractTerms },
		 *   ...
		 * ] (JSON array)
		 *
		 * team:announcements → [
		 *   { id, title, content, targetAreas, createdAt },
		 *   ...
		 * ] (JSON array)
		 */

		// Initialize empty collections for new ManagementTeam instances
		await storage.put('team:members', [])
		await storage.put('team:areas', [])
		await storage.put('team:vendor-relationships', [])
		await storage.put('team:announcements', [])

		// team:metadata is set when ManagementTeam is first created via initialize()
	}),
]
