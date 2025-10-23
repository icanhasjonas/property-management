/**
 * Durable Object Helper Functions
 *
 * Provides convenient methods for interacting with Durable Objects from GraphQL resolvers.
 */

import type { Env, GraphQLContext } from '../types'
import type { Area } from './area'
import type { Global } from './global'
import type { ManagementTeam } from './management-team'
import type { User as UserDO } from './user'

/**
 * Get Area Durable Object by ID
 */
export function getAreaDO(env: Env, areaId: string): Area {
	if (!env.AREA) {
		throw new Error('AREA Durable Object binding not available')
	}
	const id = env.AREA.idFromName(areaId)
	return env.AREA.get(id) as unknown as Area
}

/**
 * Get User Durable Object by ID
 */
export function getUserDO(env: Env, userId: string): UserDO {
	if (!env.USER) {
		throw new Error('USER Durable Object binding not available')
	}
	const id = env.USER.idFromName(userId)
	return env.USER.get(id) as unknown as UserDO
}

/**
 * Get ManagementTeam Durable Object by ID
 */
export function getManagementTeamDO(env: Env, teamId: string): ManagementTeam {
	if (!env.MANAGEMENT_TEAM) {
		throw new Error('MANAGEMENT_TEAM Durable Object binding not available')
	}
	const id = env.MANAGEMENT_TEAM.idFromName(teamId)
	return env.MANAGEMENT_TEAM.get(id) as unknown as ManagementTeam
}

/**
 * Get Area DO from GraphQL context
 * Requires areaId to be set in context
 */
export function getAreaFromContext(context: GraphQLContext): Area {
	if (!context.env) {
		throw new Error('Env not available in context')
	}
	if (!context.areaId) {
		throw new Error('Area ID not set in context')
	}
	return getAreaDO(context.env, context.areaId)
}

/**
 * Get User DO from GraphQL context
 * Uses the authenticated user's ID
 */
export function getUserFromContext(context: GraphQLContext): UserDO {
	if (!context.env) {
		throw new Error('Env not available in context')
	}
	if (!context.user) {
		throw new Error('User not authenticated')
	}
	return getUserDO(context.env, context.user.id)
}

/**
 * Get ManagementTeam DO from GraphQL context
 * Requires managementTeamId to be set in context
 */
export function getManagementTeamFromContext(context: GraphQLContext): ManagementTeam {
	if (!context.env) {
		throw new Error('Env not available in context')
	}
	if (!context.managementTeamId) {
		throw new Error('Management Team ID not set in context')
	}
	return getManagementTeamDO(context.env, context.managementTeamId)
}

/**
 * Initialize a new Area DO
 */
export async function initializeArea(
	env: Env,
	areaId: string,
	metadata: Parameters<Area['initialize']>[0],
): Promise<void> {
	const area = getAreaDO(env, areaId)
	await area.initialize(metadata)
}

/**
 * Initialize a new User DO
 */
export async function initializeUser(
	env: Env,
	userId: string,
	profile: Parameters<UserDO['initialize']>[0],
): Promise<void> {
	const user = getUserDO(env, userId)
	await user.initialize(profile)
}

/**
 * Initialize a new ManagementTeam DO
 */
export async function initializeManagementTeam(
	env: Env,
	teamId: string,
	metadata: Parameters<ManagementTeam['initialize']>[0],
): Promise<void> {
	const team = getManagementTeamDO(env, teamId)
	await team.initialize(metadata)
}

/**
 * Get the Global Durable Object
 * There is only ONE Global DO instance for the entire system
 */
export function getGlobalDO(env: Env): Global {
	if (!env.GLOBAL) {
		throw new Error('GLOBAL Durable Object binding not available')
	}
	const id = env.GLOBAL.idFromName('global')
	return env.GLOBAL.get(id) as unknown as Global
}

/**
 * Get Global DO from GraphQL context
 */
export function getGlobalFromContext(context: GraphQLContext): Global {
	if (!context.env) {
		throw new Error('Env not available in context')
	}
	return getGlobalDO(context.env)
}
