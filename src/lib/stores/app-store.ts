import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { User, Property, UserAuthentication } from '@/types'
import debug from 'debug'

const logger = debug('app:lib:store')

interface AppState {
	// User & Auth
	user: User | null
	isAuthenticated: boolean
	authMethods: UserAuthentication[]
	
	// Properties  
	currentProperty: Property | null
	properties: Property[]
	
	// UI State
	sidebarCollapsed: boolean
	theme: 'light' | 'dark' | 'system'
	
	// Loading & Error States
	isLoading: boolean
	error: string | null
	
	// Actions
	setUser: (user: User | null) => void
	setAuthMethods: (methods: UserAuthentication[]) => void
	setCurrentProperty: (property: Property | null) => void
	setProperties: (properties: Property[]) => void
	toggleSidebar: () => void
	setSidebarCollapsed: (collapsed: boolean) => void
	setTheme: (theme: 'light' | 'dark' | 'system') => void
	setLoading: (loading: boolean) => void
	setError: (error: string | null) => void
	
	// Auth actions
	login: (user: User, authMethods: UserAuthentication[]) => void
	logout: () => void
	
	// Property actions
	switchProperty: (propertyId: string) => void
	updateProperty: (property: Property) => void
	initializePropertyContext: () => void
	
	// Reset state
	reset: () => void
}

const initialState = {
	user: null,
	isAuthenticated: false,
	authMethods: [],
	currentProperty: null,
	properties: [],
	sidebarCollapsed: false,
	theme: 'system' as const,
	isLoading: false,
	error: null,
}

export const useAppStore = create<AppState>()(
	persist(
		(set, get) => ({
			...initialState,
			
			// Basic setters
			setUser: (user) => set({ user, isAuthenticated: !!user }),
			setAuthMethods: (authMethods) => set({ authMethods }),
			setCurrentProperty: (currentProperty) => set({ currentProperty }),
			setProperties: (properties) => set({ properties }),
			toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
			setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
			setTheme: (theme) => set({ theme }),
			setLoading: (isLoading) => set({ isLoading }),
			setError: (error) => set({ error }),
			
			// Auth actions
			login: (user, authMethods) => {
				logger('Login called with user:', user, 'authMethods:', authMethods)
				set({ 
					user, 
					isAuthenticated: true, 
					authMethods,
					error: null 
				})
				logger('Login state updated, isAuthenticated: true')
			},
			
			logout: () => {
				logger('Logout called, clearing store state...')
				set({ 
					user: null, 
					isAuthenticated: false, 
					authMethods: [],
					currentProperty: null,
					properties: [],
					error: null 
				})
				logger('Store state cleared, isAuthenticated: false')
			},
			
			// Property actions
			switchProperty: (propertyId) => {
				const { properties, user } = get()
				const property = properties.find(p => p.id === propertyId)
				
				// Validate that the user has access to this property
				if (property && user) {
					// Additional access validation could go here
					// For now, if the property exists in the user's properties list, they have access
					set({ currentProperty: property })
				} else {
					console.warn(`Property ${propertyId} not found or user not authenticated`)
				}
			},
			
			// Initialize property context with validation
			initializePropertyContext: () => {
				const { currentProperty, properties, user } = get()
				
				if (!user || !properties.length) {
					// User not authenticated or no properties - clear current property
					set({ currentProperty: null })
					return
				}
				
				// If we have a persisted currentProperty, validate it's still accessible
				if (currentProperty) {
					const isValidProperty = properties.some(p => p.id === currentProperty.id)
					if (!isValidProperty) {
						// Current property is no longer valid, switch to first available property
						const firstProperty = properties[0]
						set({ currentProperty: firstProperty })
						console.warn(`Previous property ${currentProperty.id} no longer accessible, switched to ${firstProperty.id}`)
					}
				} else if (properties.length > 0) {
					// No current property set, select the first one
					set({ currentProperty: properties[0] })
				}
			},
			
			updateProperty: (updatedProperty) => {
				const { properties, currentProperty } = get()
				const updatedProperties = properties.map(p => 
					p.id === updatedProperty.id ? updatedProperty : p
				)
				
				set({ 
					properties: updatedProperties,
					currentProperty: currentProperty?.id === updatedProperty.id 
						? updatedProperty 
						: currentProperty
				})
			},
			
			// Reset state
			reset: () => set(initialState),
		}),
		{
			name: 'malee-app-store',
			storage: createJSONStorage(() => localStorage),
			// Only persist certain fields
			partialize: (state) => ({
				user: state.user,
				isAuthenticated: state.isAuthenticated,
				authMethods: state.authMethods,
				currentProperty: state.currentProperty,
				properties: state.properties,
				sidebarCollapsed: state.sidebarCollapsed,
				theme: state.theme,
			}),
		}
	)
)

// Selectors for easy access
export const useAuth = () => {
	const { user, isAuthenticated, authMethods, login, logout, setAuthMethods } = useAppStore()
	return { user, isAuthenticated, authMethods, login, logout, setAuthMethods }
}

export const useProperties = () => {
	const { 
		currentProperty, 
		properties, 
		setCurrentProperty, 
		setProperties, 
		switchProperty, 
		updateProperty,
		initializePropertyContext
	} = useAppStore()
	return { 
		currentProperty, 
		properties, 
		setCurrentProperty, 
		setProperties, 
		switchProperty, 
		updateProperty,
		initializePropertyContext
	}
}

export const useUI = () => {
	const { 
		sidebarCollapsed, 
		theme, 
		isLoading, 
		error,
		toggleSidebar, 
		setSidebarCollapsed, 
		setTheme, 
		setLoading, 
		setError 
	} = useAppStore()
	return { 
		sidebarCollapsed, 
		theme, 
		isLoading, 
		error,
		toggleSidebar, 
		setSidebarCollapsed, 
		setTheme, 
		setLoading, 
		setError 
	}
}