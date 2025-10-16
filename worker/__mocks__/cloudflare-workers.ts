/**
 * Mock for cloudflare:workers module
 * Used during testing to simulate Durable Object behavior
 */

export class DurableObject {
	ctx: any
	env: any

	constructor(ctx: any, env: any) {
		this.ctx = ctx
		this.env = env
	}
}

export class RpcTarget {
	constructor() {}
}
