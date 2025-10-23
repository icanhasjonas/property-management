// Global type declarations for the application

declare global {
	interface Window {
		app: {
			debug: {
				enable: (ns?: string) => void
			}
		}
	}
}

export {}
