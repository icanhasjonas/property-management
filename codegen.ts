import type { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
	schema: './worker/schema.ts',
	documents: ['src/**/*.{ts,tsx}'],
	ignoreNoDocuments: true, // for better experience with the watcher
	generates: {
		'./src/generated/': {
			preset: 'client',
			plugins: [],
			presetConfig: {
				gqlTagName: 'gql',
			},
		},
		'./src/generated/graphql.ts': {
			plugins: [
				'typescript',
				'typescript-operations',
				'typescript-urql',
			],
			config: {
				withHooks: true,
				withComponent: false,
				withHOC: false,
			},
		},
	},
	hooks: {
		afterOneFileWrite: ['prettier --write'],
	},
}

export default config
