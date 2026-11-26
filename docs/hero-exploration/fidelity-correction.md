# Product visual fidelity correction

Status: local correction implemented; browser captures and visual acceptance remain outstanding. See `fidelity-review.md`. Approval is required before merge or deployment.

## Gap
The initial six concepts replaced inspected screenshots with simplified HTML panels. They preserved copy and interaction but did not carry through the existing application shell, card artwork, geographic textures or native mobile patterns. Functional checks did not establish visual fidelity. The previous main revision a6798fd passed all 252 tests; that result applies only to the previous implementation.

## Reference review
The original contact sheet is `comparisons/original-product-contact-sheet.jpg`. All nine required screenshots are represented. Originals remain unchanged. Desktop references use a cream application canvas, narrow left navigation, teal selected items, large rounded white surfaces, subtle geographic patterns and the established hexagonal P mark. Mobile references use a top application header and bottom navigation, with Ask Poza emphasized centrally. Cards use teal artwork, fine geometric lines and recognizable control surfaces. Ask Poza organizes a mandate, constraints, evidence and approval within the application.

## Plan and boundaries
Create five desktop/mobile business concepts using the original screenshots as direct generation references. Label all derivative screens as concepts with fictional merchant data. Keep important copy and interactive approval controls in HTML. Recompose the six existing routes using these assets. Inspect the August 1 and August 13 globe revisions against September v2 and document rendering evidence or concrete blockers. Preserve original homepage, v2, copy, fixtures, tabs and approval behavior.

The user's explicit mobile direction supersedes the older brand brief instruction to show desktop screenshots on mobile. The user's review gate supersedes AGENTS.md's push-to-main instruction. Work stays on the correction branch until visual review approval.
