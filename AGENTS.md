# FusionLab development instructions

## Mission

Build an original, globally accessible interactive Oracle Fusion Cloud textbook that trains technical consultants to think like functional consultants. The primary audience is Fusion ERP and HCM consultants. The long-term scope includes Foundations, Financials, HCM, Procurement, Projects, SCM and other Fusion application pillars as the verified curriculum expands.

The user approved the original enterprise model from the current site. Preserve its visual craft, interactions and educational value. The user rejected generic dashboard layouts, floating cards and meaningless motion.

## Product requirements

- Design a digital book with a searchable, expandable contents tree: pillar, module, submodule, topic. Provide accessible deep links and previous/next navigation.
- Keep the book readable on phones, tablets and desktop. Provide an accessible fallback to 3D; never hide the underlying explanation.
- Every published lesson must have a meaningful, topic-specific interactive visual. Every pillar, module and submodule overview must also have a relevant visual explanation of its structure and interactions.
- Build original detailed Three.js scenes, inspired by the educational approach of Bartosz Ciechanowski's Mechanical Watch, with distinct FusionLab art direction. Do not copy any proprietary page, art, or code without appropriate rights.
- Use motion to explain cause and effect. Do not apply the enterprise model or generic animated cubes indiscriminately to unrelated topics.
- Prefer original miniature architectural models, exploded views, transaction movement, state transitions, step scrubbing, and manipulable configurations wherever relevant. Use 2D diagrams as supplemental evidence or a fallback, not as a substitute for the approved 3D lesson standard.
- The existing enterprise model in dist/scene.js is the visual reference. Keep it working while modularizing the system.
- Design a calm editorial interface. Use natural typography, clear reading order, restrained colors, no purple gradients, no meaningless badges, and no excessive cards. Minimize visual and textual distractions.

## Writing rules

Write simple, natural English understandable around the world. No AI slop. No em dashes. Avoid hype, filler, decorative labels, excessive adjectives, duplicate statements or invented examples presented as real. Define unfamiliar terms at first use. Explain what, why, when and how in a human tone. Use short paragraphs and examples. Respect the approved site structure.

## Functional accuracy

For each lesson, use official Oracle documentation for the relevant release, verify actual setup task names and navigation, and clearly distinguish legal entities, business units, ledgers, legislative context, modules, configuration and transactions. Label fictional companies and scenarios as illustrative.

Never invent Oracle capabilities, exact task names, REST endpoints, table names, screenshots, local legislation, mandatory setup order or downstream effects. If unknown, say what needs validation. Do not assert real configuration or integration testing without evidence. Cite documents directly in each lesson with title, release and link; use supported and current guidance for the selected release, and identify release or localization differences. Do not automatically treat all configuration changes as reversible or safe.

Per topic, cover as applicable:
1. Business purpose and process.
2. Key concepts and relationships.
3. Setup timing, prerequisites, sequence, navigation and dependencies.
4. A concrete business example.
5. Topic-specific interactive 3D explanation.
6. Client discovery questions and explanation in business language.
7. Fit-gap options, assumptions and evidence.
8. Change impact, downstream risk, approval and rollback or recovery considerations.
9. Positive, negative, boundary and regression tests.
10. Official Oracle sources and limitations.

A planned topic remains explicitly planned until the above criteria and visual quality checks are met. Existing short lessons are baseline drafts, not finished 3D lessons. No fabricated progress percentages or misleading claims.

## Engineering

- Inspect and run the baseline first. Keep the current enterprise lesson functional.
- The current static HTML/CSS/JS prototype lives in dist/. Treat these as source, not generated assets, until migrating intentionally. Document any migration.
- Recommended scalable direction: TypeScript, React or Preact, Three.js or React Three Fiber, reusable scene primitives, accessible HTML controls and structured lesson content. Pick architecture based on a testable prototype, not fashion.
- Separate curriculum metadata, lesson content, scene specification, visual components, navigation and state. Use stable IDs and route slugs.
- Provide a scene registry and reusable camera, controls, lighting, shadows, labels, materials, interaction state, performance budget and fallback primitives. Author unique lesson-specific geometry and behavior. Lazy-load each scene, pause animations offscreen, clean up WebGL resources and honor reduced motion.
- Keep code and data in Git. Use smaller pull requests, not one huge rewrite. 
- Never include API tokens, credentials, real client data, private hosting metadata or commercial assets without rights. Do not change live Fusion setups from the learning site.
- Test actual browser interaction, desktop and mobile layout, keyboard access, WebGL and fallback, links, navigation and search. Test simulator logic against defined cases. Record failed or unverified cases.
- Before publishing, review content and visualization together; confirm that the model really explains the lesson. Keep build and deployment instructions portable.

## Definition of done

A lesson is complete only when its content is independently source-checked, its topic-specific interactive 3D visual works, its example is clearly marked, relevant setup/fit-gap/risk/test information is present, and tested behavior is documented. The current prototype is not complete by that standard.

The project's public GitHub repository is pvsairam/fusionlab. Do not write unrelated changes outside the requested scope.
