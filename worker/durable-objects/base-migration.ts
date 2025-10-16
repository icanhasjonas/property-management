/**
 * Base Migration System for Durable Objects
 *
 * Each Durable Object maintains its own version and migrations.
 * Migrations run automatically on DO initialization.
 */

export interface Migration {
	version: number
	description: string
	up: (storage: DurableObjectStorage) => Promise<void>
	down?: (storage: DurableObjectStorage) => Promise<void>
}

export interface MigrationConfig {
	migrations: Migration[]
	currentVersion: number
}

export class MigrationManager {
	private storage: DurableObjectStorage
	private config: MigrationConfig

	constructor(storage: DurableObjectStorage, config: MigrationConfig) {
		this.storage = storage
		this.config = config
	}

	/**
	 * Run all pending migrations
	 * Called automatically in DO constructor via blockConcurrencyWhile
	 */
	async runMigrations(): Promise<void> {
		const currentVersion = await this.getCurrentVersion()
		const targetVersion = this.config.currentVersion

		if (currentVersion === targetVersion) {
			return // Already up to date
		}

		if (currentVersion > targetVersion) {
			throw new Error(
				`Current version ${currentVersion} is higher than target ${targetVersion}. Rollback not supported automatically.`
			)
		}

		// Get pending migrations
		const pendingMigrations = this.config.migrations
			.filter((m) => m.version > currentVersion && m.version <= targetVersion)
			.sort((a, b) => a.version - b.version)

		if (pendingMigrations.length === 0) {
			// Set version even if no migrations (initial setup)
			await this.setVersion(targetVersion)
			return
		}

		console.log(
			`Running ${pendingMigrations.length} migrations from v${currentVersion} to v${targetVersion}`
		)

		// Run each migration in sequence
		for (const migration of pendingMigrations) {
			console.log(`  Applying v${migration.version}: ${migration.description}`)
			try {
				await migration.up(this.storage)
				await this.setVersion(migration.version)
			} catch (error) {
				console.error(`  Failed to apply v${migration.version}:`, error)
				throw new Error(
					`Migration v${migration.version} failed: ${error instanceof Error ? error.message : 'Unknown error'}`
				)
			}
		}

		console.log(`Migrations complete. Now at v${targetVersion}`)
	}

	/**
	 * Get current version from storage
	 * Returns 0 if no version stored (new DO)
	 */
	private async getCurrentVersion(): Promise<number> {
		const version = await this.storage.get<number>('system:version')
		return version ?? 0
	}

	/**
	 * Set version in storage
	 */
	private async setVersion(version: number): Promise<void> {
		await this.storage.put('system:version', version)
	}

	/**
	 * Rollback to a specific version (use with caution!)
	 */
	async rollbackTo(targetVersion: number): Promise<void> {
		const currentVersion = await this.getCurrentVersion()

		if (targetVersion >= currentVersion) {
			throw new Error(`Cannot rollback to v${targetVersion} from v${currentVersion}`)
		}

		const rollbackMigrations = this.config.migrations
			.filter((m) => m.version > targetVersion && m.version <= currentVersion)
			.sort((a, b) => b.version - a.version) // Reverse order

		console.log(
			`Rolling back ${rollbackMigrations.length} migrations from v${currentVersion} to v${targetVersion}`
		)

		for (const migration of rollbackMigrations) {
			if (!migration.down) {
				throw new Error(`Migration v${migration.version} has no down() function`)
			}

			console.log(`  Reverting v${migration.version}: ${migration.description}`)
			try {
				await migration.down(this.storage)
			} catch (error) {
				console.error(`  Failed to revert v${migration.version}:`, error)
				throw error
			}
		}

		await this.setVersion(targetVersion)
		console.log(`Rollback complete. Now at v${targetVersion}`)
	}

	/**
	 * Get migration status info
	 */
	async getStatus(): Promise<{
		currentVersion: number
		targetVersion: number
		pendingMigrations: number
		isUpToDate: boolean
	}> {
		const currentVersion = await this.getCurrentVersion()
		const targetVersion = this.config.currentVersion
		const pendingMigrations = this.config.migrations.filter(
			(m) => m.version > currentVersion && m.version <= targetVersion
		).length

		return {
			currentVersion,
			targetVersion,
			pendingMigrations,
			isUpToDate: currentVersion === targetVersion,
		}
	}
}

/**
 * Helper to create a migration
 */
export function createMigration(
	version: number,
	description: string,
	up: (storage: DurableObjectStorage) => Promise<void>,
	down?: (storage: DurableObjectStorage) => Promise<void>
): Migration {
	return { version, description, up, down }
}
