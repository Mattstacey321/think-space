Design System Rules

AI-Augmented Infinite Canvas Application

⸻

1. Core Purpose

The system exists to support complex thinking through spatial reasoning, semantic structure, and AI assistance.

Primary goals:
	•	Enable users to externalize thinking on an infinite canvas
	•	Represent knowledge as semantic blocks, not just shapes
	•	Preserve spatial memory and cognitive flow
	•	Use AI to assist reasoning, organization, and synthesis — never to replace user intent

The canvas is the source of truth.

⸻

2. Core Principles (Non-Negotiable)
	1.	Canvas First
The canvas always has visual and interaction priority.
	2.	Structure Over Navigation
Users navigate by concepts and meaning, not pages and tabs.
	3.	Contextual, Not Global
Tools and actions appear only when relevant to context or selection.
	4.	AI Is Assistive
AI suggests, explains, and drafts. Users decide and apply.
	5.	Low Chrome, High Signal
UI chrome must be minimal, calm, and secondary to content.

⸻

3. Application Shell (Layout Structure)

The application uses a desktop application shell composed of persistent and contextual regions.

Regions:
	•	Left Sidebar (Global Structure)
	•	Top Bar (Workspace Context)
	•	Main Workspace (Infinite Canvas)
	•	Right Sidebar (AI & Inspector)

All regions are siblings in the layout flow. No region overlaps another by default.

⸻

4. Left Sidebar Rules (Global Structure)

Purpose

Defines what exists in the workspace.

Allowed content
	•	Workspace / project switcher
	•	Canvas list
	•	Semantic lenses (Concepts, Decisions, Systems, Research, Notes)
	•	Global search / jump
	•	History or timeline views

Behavior rules
	•	Persistent on desktop
	•	Collapsible, but never modal
	•	Width changes push the canvas
	•	Does not change based on block selection

Forbidden content
	•	Canvas drawing tools
	•	Block-level actions
	•	AI chat or generation
	•	Undo / redo

⸻

5. Top Bar Rules (Workspace Context Bar)

Purpose

Defines where the user is and what high-level actions are possible.

Structure
	•	Left: workspace / canvas context
	•	Center: canvas title or mode indicator
	•	Right: page-level actions

Allowed content
	•	Project or canvas name
	•	Breadcrumbs (max depth: 3)
	•	Share / export
	•	View or mode toggles
	•	AI status or mode selector
	•	User profile

Behavior rules
	•	Always visible inside a workspace
	•	Updates when route or canvas changes
	•	Never scrolls with content

Forbidden content
	•	Drawing or editing tools
	•	Deep navigation trees
	•	Frequently used commands

⸻

6. Main Workspace Rules (Infinite Canvas)

Purpose

Primary thinking and creation surface.

Rules
	•	Occupies remaining space between sidebars
	•	Responds fluidly to sidebar resizing
	•	Supports infinite pan and zoom
	•	Maintains spatial memory
	•	Shows content state clearly (selection, focus, mode)

Priority

This region must always dominate visual hierarchy.

⸻

7. Canvas Tooling Rules

Placement
	•	Floating toolbar or edge-attached toolbar
	•	Never embedded in sidebars or top bar

Behavior
	•	Visible but visually lightweight
	•	Context-aware (selection-based)
	•	Disappears or minimizes when not in use

⸻

8. Right Sidebar Rules (AI & Inspector Panel)

Purpose

Augments the canvas with insight, explanation, and transformation.

This panel acts as:
	•	AI Assistant
	•	Block Inspector
	•	Contextual Advisor

Behavior rules
	•	Collapsed by default
	•	User-controlled toggle
	•	Pushes the canvas when opened
	•	Narrower than the left sidebar

⸻

9. AI Assistant Rules

AI awareness

AI may observe:
	•	Current canvas
	•	Visible viewport
	•	Selected blocks
	•	Semantic block metadata

AI output

AI may:
	•	Explain structures
	•	Summarize selections
	•	Suggest new blocks
	•	Propose connections
	•	Draft content

AI limitations

AI must never:
	•	Modify the canvas silently
	•	Navigate autonomously
	•	Block user input
	•	Override spatial structure

All changes require explicit user confirmation.

⸻

10. Block Interaction Rules
	•	Blocks are semantic entities
	•	Editing is direct and inline
	•	Advanced controls appear in the inspector
	•	Selection drives context everywhere

Selection state must always be clear.

⸻

11. Navigation Model Rules
	•	No browser-style tabs for canvases
	•	Navigation is concept-driven
	•	Switching context preserves canvas state
	•	Command palette and AI are preferred for jumping

⸻

12. Professional Quality Signals

The system should communicate professionalism through:
	•	Reduced visual noise
	•	Consistent spacing and alignment
	•	Predictable interaction patterns
	•	Calm, restrained animations
	•	Clear separation of structure vs content

⸻

13. System Summary (AI-Readable)

An AI-augmented infinite canvas application where semantic blocks represent structured thinking. The layout prioritizes a dominant canvas, minimal chrome, concept-driven navigation, and an inspector-style AI assistant that observes, suggests, and drafts without disrupting user control.