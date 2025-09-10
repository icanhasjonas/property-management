import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Filter, Bell, Clock, Users, AlertTriangle } from 'lucide-react'
import { PageWrapper } from '../layout/page-wrapper'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Badge } from '../ui/badge'
import { Separator } from '../ui/separator'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Textarea } from '../ui/textarea'
import { Label } from '../ui/label'
import { toast } from 'sonner'
import { communityAPI, type Announcement } from '../../lib/api/community'
import { useAuth } from '../../lib/stores/app-store'

interface CreateAnnouncementData {
	title: string
	content: string
	priority: Announcement['priority']
	targetAudience: Announcement['targetAudience']
	expiryDate?: Date
	targetProperties?: string[]
}

export default function AnnouncementsPage() {
	const [announcements, setAnnouncements] = useState<Announcement[]>([])
	const [filteredAnnouncements, setFilteredAnnouncements] = useState<Announcement[]>([])
	const [loading, setLoading] = useState(true)
	const [searchTerm, setSearchTerm] = useState('')
	const [filterPriority, setFilterPriority] = useState<string>('all')
	const [showCreateDialog, setShowCreateDialog] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)
	
	const { user } = useAuth()

	// Form state for creating announcements
	const [formData, setFormData] = useState<CreateAnnouncementData>({
		title: '',
		content: '',
		priority: 'normal',
		targetAudience: 'all',
	})

	const loadAnnouncements = useCallback(async () => {
		try {
			setLoading(true)
			const data = await communityAPI.getAnnouncements(user?.id || 'demo-user')
			setAnnouncements(data)
		} catch {
			toast.error('Error loading announcements. Please try again later.')
		} finally {
			setLoading(false)
		}
	}, [user?.id])

	const filterAnnouncements = useCallback(() => {
		let filtered = announcements

		// Filter by search term
		if (searchTerm) {
			filtered = filtered.filter(announcement =>
				announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				announcement.content.toLowerCase().includes(searchTerm.toLowerCase())
			)
		}

		// Filter by priority
		if (filterPriority !== 'all') {
			filtered = filtered.filter(announcement => announcement.priority === filterPriority)
		}

		setFilteredAnnouncements(filtered)
	}, [announcements, searchTerm, filterPriority])

	useEffect(() => {
		loadAnnouncements()
	}, [loadAnnouncements])

	useEffect(() => {
		filterAnnouncements()
	}, [announcements, searchTerm, filterPriority, filterAnnouncements])

	async function handleMarkAsRead(announcementId: string) {
		try {
			await communityAPI.markAnnouncementAsRead(announcementId, user?.id || 'demo-user')
			// Update local state to reflect read status
			setAnnouncements(prev => prev.map(announcement => {
				if (announcement.id === announcementId) {
					const existingReceipt = announcement.readBy.find(r => r.userId === (user?.id || 'demo-user'))
					if (!existingReceipt) {
						return {
							...announcement,
							readBy: [...announcement.readBy, { userId: user?.id || 'demo-user', readAt: new Date() }]
						}
					}
				}
				return announcement
			}))

			toast.success('Announcement marked as read. Thank you for staying informed.')
		} catch {
			toast.error('Failed to mark announcement as read.')
		}
	}

	async function handleCreateAnnouncement() {
		if (!formData.title.trim() || !formData.content.trim()) {
			toast.error('Please provide both title and content.')
			return
		}

		try {
			setIsSubmitting(true)
			const newAnnouncement = await communityAPI.createAnnouncement(
				formData.title,
				formData.content,
				formData.priority,
				formData.targetAudience,
				formData.expiryDate,
				formData.targetProperties
			)

			setAnnouncements(prev => [newAnnouncement, ...prev])
			setShowCreateDialog(false)
			
			// Reset form
			setFormData({
				title: '',
				content: '',
				priority: 'normal',
				targetAudience: 'all',
			})

			toast.success('Your announcement has been published to the community.')
		} catch {
			toast.error('Error creating announcement. Please try again later.')
		} finally {
			setIsSubmitting(false)
		}
	}

	function getPriorityIcon(priority: Announcement['priority']) {
		switch (priority) {
			case 'urgent':
				return <AlertTriangle className="h-4 w-4" />
			case 'high':
				return <Bell className="h-4 w-4" />
			default:
				return <Clock className="h-4 w-4" />
		}
	}

	function getPriorityColor(priority: Announcement['priority']) {
		switch (priority) {
			case 'urgent':
				return 'bg-red-100 text-red-800 border-red-200'
			case 'high':
				return 'bg-orange-100 text-orange-800 border-orange-200'
			case 'normal':
				return 'bg-blue-100 text-blue-800 border-blue-200'
			case 'low':
				return 'bg-gray-100 text-gray-800 border-gray-200'
		}
	}

	function getTargetAudienceIcon(_targetAudience: Announcement['targetAudience']) {
		return <Users className="h-4 w-4" />
	}

	function AnnouncementCard({ announcement }: { announcement: Announcement }) {
		const isRead = announcement.readBy.some(r => r.userId === (user?.id || 'demo-user'))
		const isExpired = announcement.expiryDate && announcement.expiryDate < new Date()

		return (
			<Card className={`transition-all ${isRead ? 'opacity-75' : ''} ${isExpired ? 'border-gray-200' : ''}`}>
				<CardHeader className="pb-3">
					<div className="flex items-start justify-between">
						<div className="space-y-2">
							<div className="flex items-center gap-2">
								<CardTitle className="text-lg">{announcement.title}</CardTitle>
								{!isRead && <div className="h-2 w-2 bg-blue-600 rounded-full" />}
							</div>
							<div className="flex items-center gap-2">
								<Badge className={getPriorityColor(announcement.priority)}>
									{getPriorityIcon(announcement.priority)}
									<span className="ml-1 capitalize">{announcement.priority}</span>
								</Badge>
								<Badge variant="outline">
									{getTargetAudienceIcon(announcement.targetAudience)}
									<span className="ml-1 capitalize">{announcement.targetAudience}</span>
								</Badge>
								{isExpired && (
									<Badge variant="outline" className="text-gray-500">
										Expired
									</Badge>
								)}
							</div>
						</div>
						<div className="text-right text-xs text-muted-foreground">
							<div>{announcement.publishDate.toLocaleDateString()}</div>
							{announcement.expiryDate && (
								<div>Expires: {announcement.expiryDate.toLocaleDateString()}</div>
							)}
						</div>
					</div>
				</CardHeader>
				<CardContent className="space-y-3">
					<p className="text-sm">{announcement.content}</p>
					
					{announcement.attachments && announcement.attachments.length > 0 && (
						<div>
							<Separator className="my-3" />
							<p className="text-xs text-muted-foreground">
								{announcement.attachments.length} attachment(s)
							</p>
						</div>
					)}

					<Separator />
					
					<div className="flex items-center justify-between">
						<div className="text-xs text-muted-foreground">
							By {announcement.createdBy} • {announcement.readBy.length} read
						</div>
						{!isRead && (
							<Button 
								size="sm" 
								variant="outline"
								onClick={() => handleMarkAsRead(announcement.id)}
							>
								Mark as Read
							</Button>
						)}
					</div>
				</CardContent>
			</Card>
		)
	}

	const isAdmin = false // TODO: Check admin permissions properly (user.role doesn't exist)

	return (
		<PageWrapper title="Community Announcements">
			<div className="space-y-6">
				{/* Header with search, filters, and create button */}
				<div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
					<div className="flex flex-col sm:flex-row gap-4 flex-1">
						<div className="relative flex-1 max-w-sm">
							<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
							<Input
								placeholder="Search announcements..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="pl-9"
							/>
						</div>
						<Select value={filterPriority} onValueChange={setFilterPriority}>
							<SelectTrigger className="w-full sm:w-[180px]">
								<Filter className="h-4 w-4 mr-2" />
								<SelectValue placeholder="Filter by priority" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Priorities</SelectItem>
								<SelectItem value="urgent">Urgent</SelectItem>
								<SelectItem value="high">High</SelectItem>
								<SelectItem value="normal">Normal</SelectItem>
								<SelectItem value="low">Low</SelectItem>
							</SelectContent>
						</Select>
					</div>
					
					{isAdmin && (
						<Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
							<DialogTrigger asChild>
								<Button>
									<Plus className="h-4 w-4 mr-2" />
									Create Announcement
								</Button>
							</DialogTrigger>
							<DialogContent className="sm:max-w-[600px]">
								<DialogHeader>
									<DialogTitle>Create Community Announcement</DialogTitle>
									<DialogDescription>
										Share important information with the community members.
									</DialogDescription>
								</DialogHeader>
								<div className="space-y-4">
									<div className="space-y-2">
										<Label htmlFor="title">Title</Label>
										<Input
											id="title"
											value={formData.title}
											onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
											placeholder="Enter announcement title"
										/>
									</div>

									<div className="space-y-2">
										<Label htmlFor="content">Content</Label>
										<Textarea
											id="content"
											value={formData.content}
											onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
											placeholder="Enter announcement content"
											rows={4}
										/>
									</div>

									<div className="grid grid-cols-2 gap-4">
										<div className="space-y-2">
											<Label htmlFor="priority">Priority</Label>
											<Select 
												value={formData.priority} 
												onValueChange={(value: Announcement['priority']) => 
													setFormData(prev => ({ ...prev, priority: value }))
												}
											>
												<SelectTrigger>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="low">Low</SelectItem>
													<SelectItem value="normal">Normal</SelectItem>
													<SelectItem value="high">High</SelectItem>
													<SelectItem value="urgent">Urgent</SelectItem>
												</SelectContent>
											</Select>
										</div>

										<div className="space-y-2">
											<Label htmlFor="audience">Target Audience</Label>
											<Select 
												value={formData.targetAudience}
												onValueChange={(value: Announcement['targetAudience']) => 
													setFormData(prev => ({ ...prev, targetAudience: value }))
												}
											>
												<SelectTrigger>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="all">All Users</SelectItem>
													<SelectItem value="owners">Property Owners</SelectItem>
													<SelectItem value="agents">Agents Only</SelectItem>
												</SelectContent>
											</Select>
										</div>
									</div>

									<div className="flex justify-end gap-3">
										<Button 
											variant="outline" 
											onClick={() => setShowCreateDialog(false)}
											disabled={isSubmitting}
										>
											Cancel
										</Button>
										<Button 
											onClick={handleCreateAnnouncement}
											disabled={isSubmitting}
										>
											{isSubmitting ? 'Creating...' : 'Create Announcement'}
										</Button>
									</div>
								</div>
							</DialogContent>
						</Dialog>
					)}
				</div>

				{/* Announcements list */}
				{loading ? (
					<div className="text-center py-8">Loading announcements...</div>
				) : filteredAnnouncements.length === 0 ? (
					<Card>
						<CardContent className="text-center py-8">
							<Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
							<h3 className="text-lg font-semibold mb-2">No announcements found</h3>
							<p className="text-muted-foreground">
								{searchTerm || filterPriority !== 'all' 
									? 'Try adjusting your search or filter criteria.'
									: 'Check back later for community updates.'
								}
							</p>
						</CardContent>
					</Card>
				) : (
					<div className="space-y-4">
						{filteredAnnouncements.map((announcement) => (
							<AnnouncementCard key={announcement.id} announcement={announcement} />
						))}
					</div>
				)}
			</div>
		</PageWrapper>
	)
}