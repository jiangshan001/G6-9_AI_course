# UI Patterns for a Student-Facing Scientific Lab

## Design rules

1. Put the current learning question before a control panel.
2. Use clear setup states instead of sample numbers that resemble results.
3. Keep navigation stable: Dashboard, Dataset, Augment, Train, Compare, Test, Error Analysis.
4. Use one visual focus per card and enough contrast for classroom projection.
5. Present predictions and ground truth as separate evidence layers.
6. Use language that distinguishes observation from explanation.

## Interaction patterns

| Situation | Student-facing response |
| --- | --- |
| Dataset missing | “Dataset Not Configured” with the exact local preparation command |
| No model | “No trained model is available yet” rather than a demonstration detection |
| Training starts | Show the job ID and real process status; poll the backend |
| Training fails | Preserve the process message and link the student to the experiment run |
| Two experiments differ | List every changed setting and label whether the comparison is fair |
| Evaluation error exists | State the outcome, show evidence, then invite a hypothesis |
| Confidence changes | Describe the threshold trade-off without claiming a universal best value |
