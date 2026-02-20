# Submission Summary

## Track Chosen

<!-- Mark your choice with [x] -->

- [x] Backend Only
- [ ] Frontend Only
- [ ] Full-Stack (Both)

## GitHub Copilot Usage Summary

<!-- Describe how you used AI throughout the test. Be specific about when and how you leveraged AI tools. -->

I first asked GitHub Copilot to give me suggestions on the fields for the task feature as well on the architecture of the overall API, then after looking at the suggestions, I evaluated the suggestions and asked it to make a few tweaks.

Following this, I went into the Plan mode and asked copilot to create a plan for the implementation, I iterated on the plan by asking specific things and deciding between a few choices that it gave me.

Once I was happy with the plan I asked copilot to start implementation in the Agent mode.

## Key Prompts Used

<!-- List 3-5 important prompts you used with your AI assistant -->

1. we are building a task management API with support for all the CRUD operations, the datastorage will be in memory, hence no database will be needed, this API must follow all the RESTful conventions, have input validation and comprehensive error handling.

Suggest the basic design of the feature, as in what fields to have in the feature.
Suggest the most efficient, modular and scalable architecture appropriate for this task management API

2. yes, everyhing looks good to me.
   Notes:

For validation use Zod instead of Joi
create a plan based on the suggestions and take into account provided feedback here

3. yes to all further considerations.

Add filtering on task status, due date, createdAt, updatedAt
Add the ability to search on title, with partial search support that is for example, even if the search input is 'te' records with 'tests' must be in the output
Add comprehensive comments for documentation of each controller functionality
Add unit tests for each controller to catch bugs in testing
Everything else looks good
create a new plan with above considerations.

## Design Decisions (optional)

<!-- Explain key architectural or implementation decisions you made and why -->

- **Decision 1:** I asked copilot to add unit tests
  - **Reasoning:** To test the correctness of the implementation

-

## Challenges Faced

<!-- Optional: Describe any challenges encountered and how you overcame them -->

There was an issue with the unit tests implementation with Zod due to breaking changes between versions, to solve that with copilot I started a new chat session with no previous context and told copilot to fix the issue in agent mode.

## Time Breakdown

<!-- Optional: Approximate time spent on each phase -->

- Planning & Setup: [30 minutes]
- Core Implementation: [15 minutes]
- Testing & Debugging: [5 minutes]
- Additional Requirements (30-min mark): [5 minutes]
- Additional Requirements (45-min mark): [5 minutes]
- Optional Challenge (if attempted): [X minutes]

## Optional Challenge

<!-- If you attempted an optional challenge, specify which one -->

- [ ] Not Attempted
- [ ] Option 1: Request Logging Middleware
- [x] Option 2: API Pagination
- [x] Option 3: Advanced Validation
- [x] Option 4: Task Filtering & Search
- [ ] Option 5: Form Validation & UX
- [ ] Option 6: Drag-and-Drop Task Reordering
- [ ] Option 7: Local Storage / Offline Support
- [ ] Option 8: Real-time Updates
- [ ] Option 9: Task Statistics Dashboard

## Additional Notes

<!-- Any other information you'd like to share about your implementation -->

[Write your response here]

---

## Submission Checklist

<!-- Verify before submitting -->

- [x] Code pushed to public GitHub repository
- [x] All mandatory requirements completed
- [ ] Code is tested and functional
- [x] README updated (if needed)
- [x] This SUBMISSION.md file completed
- [x] MS Teams recording completed and shared
- [x] GitHub repository URL provided to RM
- [x] MS Teams recording link provided to RM
