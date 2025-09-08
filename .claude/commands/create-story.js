// /create-story command implementation
// This command helps create well-crafted user stories for the Malee Beach Community Portal

const fs = require('fs');
const path = require('path');

const EPIC_MAPPINGS = {
	'AUTH': { name: 'Authentication & User Management', folder: 'authentication' },
	'PROP': { name: 'Property Management', folder: 'property-management' },
	'SERV': { name: 'Service & Product Management', folder: 'service-management' },
	'WORK': { name: 'Work Order Management', folder: 'work-orders' },
	'FINC': { name: 'Financial Management', folder: 'financial' },
	'CONT': { name: 'Contract Management', folder: 'contracts' },
	'DASH': { name: 'Dashboard & Community Information', folder: 'dashboard' },
	'ANAL': { name: 'Reporting & Analytics', folder: 'analytics' },
	'PERM': { name: 'Permission & Access Management', folder: 'permissions' }
};

class UserStoryCreator {
	constructor() {
		this.storyData = {};
		this.questions = [
			{
				key: 'userType',
				question: 'Who is the primary user for this story? (e.g., Property Owner, Agent, Admin, Community Manager)',
				required: true
			},
			{
				key: 'goal',
				question: 'What specific functionality or feature does the user need?',
				required: true
			},
			{
				key: 'value',
				question: 'Why is this important? What value or benefit does it provide to the user?',
				required: true
			},
			{
				key: 'epic',
				question: 'Which epic does this story belong to?',
				required: true,
				options: Object.keys(EPIC_MAPPINGS).map(key => `${key} - ${EPIC_MAPPINGS[key].name}`)
			},
			{
				key: 'priority',
				question: 'What is the priority level?',
				required: true,
				options: ['Low', 'Medium', 'High', 'Critical']
			},
			{
				key: 'acceptanceCriteria',
				question: 'What are the specific acceptance criteria? (List each criterion)',
				required: true,
				multiple: true
			},
			{
				key: 'technicalRequirements',
				question: 'Are there any specific technical requirements or components needed?',
				required: false
			},
			{
				key: 'dependencies',
				question: 'Does this story depend on any other stories or external factors?',
				required: false
			},
			{
				key: 'estimate',
				question: 'What is the estimated effort? (story points 1-13 or hours)',
				required: false
			}
		];
	}

	async createStory(initialInput = '') {
		console.log('🎯 User Story Creator - Malee Beach Community Portal');
		
		// Show guide if no initial input provided
		if (!initialInput || initialInput.trim() === '') {
			return this.showGuide();
		}
		
		console.log('Let me help you craft a comprehensive user story.\n');
		console.log(`Initial context: "${initialInput}"`);
		this.parseInitialInput(initialInput);

		await this.gatherInformation();
		const story = this.generateStory();
		const filePath = this.saveStory(story);
		this.updateProgress();
		
		return {
			message: `✅ User story created successfully!`,
			filePath: filePath,
			story: story
		};
	}

	showGuide() {
		const guide = `
📚 **User Story Creation Guide**

This command helps you create well-crafted user stories for the Malee Beach Community Portal.

## 🎯 **How It Works**

1. **Describe your story** - Provide initial context about what you want to build
2. **Answer questions** - I'll ask targeted questions to gather complete requirements
3. **Get a complete story** - Receive a properly formatted story with acceptance criteria
4. **Auto-organized** - Stories are automatically placed in the correct epic folder

## 📂 **Available Epics**

• **AUTH** - Authentication & User Management
  Login systems, user accounts, permissions, security features

• **PROP** - Property Management
  Property details, switching, information display, rental status

• **SERV** - Service & Product Management
  Service catalog, subscriptions, scheduling, alerts

• **WORK** - Work Order Management
  Maintenance requests, tracking, priority handling, analytics

• **FINC** - Financial Management
  Invoices, payments, reporting, cost tracking

• **CONT** - Contract Management
  Document storage, expiration tracking, sharing permissions

• **DASH** - Dashboard & Community Information
  User dashboards, community resources, announcements

• **ANAL** - Reporting & Analytics
  Data visualization, insights, performance metrics

• **PERM** - Permission & Access Management
  Role-based access, delegation, audit logging

## ✨ **Example Usage**

\`\`\`
/create-story property owner login with passkey
/create-story agent wants to view all properties they manage
/create-story admin needs to approve service subscription changes
/create-story user wants to submit urgent work order for electrical issue
/create-story property owner needs to view monthly invoice breakdown
\`\`\`

## 💡 **Tips for Good Stories**

• **Be specific** about the user type (Property Owner, Agent, Admin, etc.)
• **Focus on the goal** - what does the user want to accomplish?
• **Include the why** - what value does this provide?
• **Think mobile-first** - most users will access via mobile devices

## 🚀 **Ready to Start?**

Use \`/create-story [your description]\` to begin creating a story!

Examples:
• \`/create-story owner wants to switch between properties\`
• \`/create-story maintenance staff needs work order notifications\`
• \`/create-story admin creates user invitations with specific permissions\`
`;

		return {
			message: guide,
			showGuide: true
		};
	}

	parseInitialInput(input) {
		// Simple parsing to extract potential user type and goal
		const lowerInput = input.toLowerCase();
		
		// Try to identify user type
		if (lowerInput.includes('property owner') || lowerInput.includes('owner')) {
			this.storyData.userType = 'Property Owner';
		} else if (lowerInput.includes('agent')) {
			this.storyData.userType = 'Agent';
		} else if (lowerInput.includes('admin')) {
			this.storyData.userType = 'Admin';
		}

		// Try to identify epic based on keywords
		if (lowerInput.includes('login') || lowerInput.includes('auth') || lowerInput.includes('passkey')) {
			this.storyData.epic = 'AUTH';
		} else if (lowerInput.includes('property') || lowerInput.includes('house') || lowerInput.includes('villa')) {
			this.storyData.epic = 'PROP';
		} else if (lowerInput.includes('invoice') || lowerInput.includes('payment') || lowerInput.includes('financial')) {
			this.storyData.epic = 'FINC';
		} else if (lowerInput.includes('work order') || lowerInput.includes('maintenance')) {
			this.storyData.epic = 'WORK';
		}

		// Extract potential goal
		if (!this.storyData.goal) {
			this.storyData.goal = input;
		}
	}

	async gatherInformation() {
		for (const question of this.questions) {
			if (!this.storyData[question.key] || 
				(question.multiple && !Array.isArray(this.storyData[question.key]))) {
				
				await this.askQuestion(question);
			}
		}
	}

	async askQuestion(question) {
		let prompt = `\n📝 ${question.question}`;
		
		if (question.options) {
			prompt += '\nOptions:\n' + question.options.map((opt, i) => `  ${i + 1}. ${opt}`).join('\n');
		}
		
		if (!question.required) {
			prompt += ' (optional)';
		}
		
		if (question.multiple) {
			prompt += ' (enter multiple items, one per line, empty line to finish)';
		}
		
		prompt += '\n> ';

		// In a real implementation, this would be an interactive prompt
		// For Claude Code slash commands, this is handled by the conversation flow
		console.log(prompt);
	}

	generateStory() {
		const epic = EPIC_MAPPINGS[this.storyData.epic];
		const storyNumber = this.getNextStoryNumber(this.storyData.epic);
		
		const story = {
			id: `${this.storyData.epic}-${storyNumber}`,
			title: this.generateTitle(),
			epic: epic.name,
			userType: this.storyData.userType,
			goal: this.storyData.goal,
			value: this.storyData.value,
			priority: this.storyData.priority,
			estimate: this.storyData.estimate,
			acceptanceCriteria: Array.isArray(this.storyData.acceptanceCriteria) 
				? this.storyData.acceptanceCriteria 
				: [this.storyData.acceptanceCriteria],
			technicalRequirements: this.storyData.technicalRequirements,
			dependencies: this.storyData.dependencies,
			status: 'Not Started',
			created: new Date().toISOString().split('T')[0]
		};

		return story;
	}

	generateTitle() {
		// Create a concise title from the goal
		const words = this.storyData.goal.toLowerCase().split(' ');
		const title = words.slice(0, 6).join(' ');
		return title.charAt(0).toUpperCase() + title.slice(1);
	}

	getNextStoryNumber(epicCode) {
		// In a real implementation, this would scan existing stories
		// For now, return a placeholder
		return '001';
	}

	saveStory(story) {
		const epic = EPIC_MAPPINGS[story.id.split('-')[0]];
		const epicDir = path.join(process.cwd(), 'docs', 'stories', 'epics', epic.folder);
		
		// Ensure directory exists
		if (!fs.existsSync(epicDir)) {
			fs.mkdirSync(epicDir, { recursive: true });
		}

		const fileName = `${story.id.toLowerCase()}-${story.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`;
		const filePath = path.join(epicDir, fileName);

		const content = this.generateMarkdown(story);
		fs.writeFileSync(filePath, content);

		return filePath;
	}

	generateMarkdown(story) {
		const acceptanceCriteria = story.acceptanceCriteria
			.map(criterion => `- [ ] ${criterion}`)
			.join('\n');

		return `# ${story.title}

**Story ID**: ${story.id}  
**Epic**: ${story.epic}  
**Status**: ${story.status}  
**Priority**: ${story.priority}  
**Estimate**: ${story.estimate || 'TBD'}  
**Assigned To**: TBD  
**Created**: ${story.created}  
**Updated**: ${story.created}  

## User Story

**As a** ${story.userType}  
**I want** ${story.goal}  
**So that** ${story.value}

## Acceptance Criteria

${acceptanceCriteria}

## Technical Requirements

### Frontend Components
${story.technicalRequirements || 'TBD'}

### Backend Requirements
TBD

### Testing Requirements
- [ ] Unit tests for core functionality
- [ ] Integration tests for user flows
- [ ] E2E tests for critical paths

## Definition of Done

- [ ] Code implemented and reviewed
- [ ] All acceptance criteria met
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] PROGRESS.md updated with completion status
- [ ] Deployed to staging/production

## Dependencies

${story.dependencies || 'None identified'}

## Notes

Created via /create-story command on ${story.created}

---

**Related Stories**: TBD  
**Epic Link**: [${story.epic}](../README.md)`;
	}

	updateProgress() {
		// In a real implementation, this would update PROGRESS.md
		console.log('📊 PROGRESS.md should be updated with the new story status');
	}
}

// Export for Claude Code slash command usage
module.exports = { UserStoryCreator };