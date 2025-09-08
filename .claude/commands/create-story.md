# Create User Story Command

## Command
`/create-story`

## Description
Creates a well-crafted user story for the Malee Beach Community Portal project. This command takes on the persona of a product manager and business analyst to help create comprehensive user stories with proper formatting and placement in the docs/stories/ directory.

## Usage
```
/create-story [optional initial description]
```

When called without arguments, displays a helpful guide with examples and epic information.

## Examples
```
/create-story
/create-story user login with passkey
/create-story property owner wants to view invoices
/create-story agent submits work order for plumbing issue
/create-story admin manages service subscriptions
```

## Behavior

When called **without arguments**: Shows an interactive guide with:
- Quick overview of the story creation process
- Available epic categories with descriptions
- Example story formats
- Tips for writing effective user stories

When called **with arguments**: The command will:

1. **Gather Requirements**: Ask targeted questions to collect all necessary information:
   - User type/persona (property owner, agent, admin, etc.)
   - Goal or desired functionality  
   - Business value and motivation
   - Epic classification
   - Priority level
   - Technical considerations

2. **Create Comprehensive Story**: Generate a complete user story following the template in `docs/stories/templates/user-story-template.md` including:
   - Properly formatted "As a... I want... So that..." statement
   - Detailed acceptance criteria
   - Technical requirements
   - Testing requirements
   - Definition of done

3. **Determine Placement**: Automatically determine the correct epic and file name based on the story content

4. **Update Tracking**: Update the PROGRESS.md file with the new story

## Interactive Process

The command will ask questions systematically until it has enough information:

- **User Context**: "Who is the primary user for this story?"
- **Functionality**: "What specific functionality or feature do they need?"
- **Value Proposition**: "Why is this important? What value does it provide?"
- **Epic Classification**: "Which epic does this belong to?" (with suggestions)
- **Priority**: "What's the priority level and why?"
- **Technical Scope**: "Are there any specific technical requirements or constraints?"
- **Dependencies**: "Does this depend on any other stories or external factors?"

## Output Location

Stories are saved to:
- `docs/stories/epics/{epic-name}/{EPIC-NUM}-{brief-description}.md`

The story file name follows the convention:
`{EPIC-ABBREVIATION}-{NUMBER}-{brief-description}.md`

## Persona

This command takes on the role of an experienced product manager who:
- Asks clarifying questions to understand requirements
- Ensures stories are well-defined and actionable
- Considers technical feasibility and dependencies
- Focuses on user value and business outcomes
- Follows agile best practices for story writing