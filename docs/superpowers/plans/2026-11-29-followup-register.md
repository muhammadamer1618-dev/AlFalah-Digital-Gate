# Teacher follow-up register
Approved scope: additive service inside the existing teacher page; assigned grade/section/subject only, automatic roster, five attendance columns, seven editable title/maximum/mark columns, existing logos, assigned teacher/supervisor names, A4 landscape printing with repeating table head. Preserve existing services.

1. Add failing behavior tests for assignment scope, student filtering/sorting, supervisor attribution and printable text escaping.
2. Implement an isolated JS module and scoped stylesheet; mount an in-page feature using the existing dashboard behavior. Keep entries in memory for this session, isolated per selection. Do not write official marks or attendance.
3. Print a DOM clone in an isolated same-origin frame, converting all inputs to text; wait for images/fonts, use A4 landscape and repeat thead. Never embed executable code into a print string.
4. Run all existing/new tests, check JS syntax and inspect diff. Test real teacher selections, titles, entries, logos, attribution and browser print preview; verify existing grading remains available.
5. Publish atomically to current main using a lease, inspect deployment and re-test on the live site. Report any test that cannot be completed.

Review focus: stale roster races; forged selections; numeric/string grade values; duplicate supervisor links; input text escaping; long/multiple-page rosters; existing dashboard behavior and sync exclusions.
