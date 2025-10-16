/**
 * Area Durable Object Migrations
 *
 * Each migration version represents a schema change.
 * Migrations are stored as code (not SQL files) for type safety and simplicity.
 */

import { createMigration, type Migration } from './base-migration'

/**
 * CURRENT VERSION - increment this when adding new migrations
 */
export const AREA_CURRENT_VERSION = 1

/**
 * All Area migrations in chronological order
 */
export const areaMigrations: Migration[] = [
	createMigration(1, 'Initial Area schema setup', async (storage) => {
		/**
		 * STORAGE SCHEMA V1
		 * ──────────────────────────────────────────
		 * area:metadata → { id, name, type, legalEntity, ... }
		 *
		 * units:{unitId} → { id, displayName, type, specs, ... }
		 * unit:list → [unitId1, unitId2, ...]
		 *
		 * workorder:{woId} → { id, unitId, title, status, ... }
		 * workorder:list → [woId1, woId2, ...]
		 * workorder:byUnit:{unitId} → [woId1, woId2, ...]
		 *
		 * service:{serviceId} → { id, unitId, name, status, ... }
		 * service:list → [serviceId1, serviceId2, ...]
		 *
		 * invoice:{invoiceId} → { id, unitId, amount, ... }
		 * invoice:list → [invoiceId1, invoiceId2, ...]
		 *
		 * asset:{assetId} → { id, unitId, type, ... }
		 * asset:list → [assetId1, assetId2, ...]
		 *
		 * unit:permissions:{unitId} → [
		 *   { userId, accessType, startDate, endDate },
		 *   ...
		 * ]
		 */

		// Initialize empty lists for new Area instances
		await storage.put('unit:list', [])
		await storage.put('workorder:list', [])
		await storage.put('service:list', [])
		await storage.put('invoice:list', [])
		await storage.put('asset:list', [])

		// area:metadata is set when Area is first created via initialize()
	}),

	// Example of future migration:
	// createMigration(
	// 	2,
	// 	'Add contract tracking',
	// 	async (storage) => {
	// 		await storage.put('contract:list', [])
	// 	},
	// 	async (storage) => {
	// 		// Optional: rollback function
	// 		await storage.delete('contract:list')
	// 	}
	// ),
]
