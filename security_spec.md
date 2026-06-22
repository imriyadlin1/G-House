# G-House Security Specification & Threat Model (TDD)

## 1. Data Invariants
1. **User Ownership & Identity Integrity (RBAC)**: Users can only create their own `household_members` profile matching their authenticated `request.auth.uid`. No user can promote themselves to `Owner` or escalate their permissions, only a pre-existing `Owner` is allowed to update another user's privileges.
2. **Access Isolation (Tenant)**: All read, write, and list requests on `expenses`, `tasks`, `plants`, `budget_limits`, and `app_settings` are strictly restricted to verified household members registered in the `household_members` collection.
3. **Budget Safety Valve**: Any member can update the live calculated `spent` value of `budget_limits` to keep indices accurate when logging expenses, but ONLY members with the `manageBudget` permission can alter the primary limit baseline or create/delete categories.
4. **Task Assignment Locking**: Standard users can only complete tasks assigned to them or tasks they created. Only authorized task managers with `manageTasks` permission can assign, update complete task metadata, or delete tasks.
5. **Plant Care Authorization**: Only members with `managePlants` permission can add or delete plant items, but watering/moisture level updates can be logged as part of routine chores.
6. **AI Alignment Isolation**: Only household `Owners` can write or alter `app_settings` configuration, preventing prompt injection or model hijacking by general household members.
7. **Temporal & Value Coercion Protection**: All creation IDs, numbers, and strings are constrained to safe limits to prevent wallet exhaustion and denial-of-service storage poisoning.

---

## 2. The Dirty Dozen (Threat Vectors)
Here are 12 malicious payloads designed to bypass G-House business rules, along with their expected rejection status:

1. **Self-Promotion Hack**: A standard user attempts to update their role to `Owner`.
2. **Permission Theft**: A user attempts to update their own `permissions` map inside `household_members` to gain `manageSettings=true`.
3. **Spoofed Created-By Expense**: A user attempts to post an expense under another active member's name and UID.
4. **Malicious ID Injection**: A user attempts to create a plant with an ID containing massive special characters (e.g. `../inject-attack`).
5. **Unauth Budget Manipulation**: An unauthorized member attempts to change the limits of 'מזון וסופרמרקט' to ₪0.
6. **Task Completion Hijack**: A user attempts to toggle completion of a task assigned to and created by someone else when they lack assignee status.
7. **Negative Budget Limit**: An owner attempts to set a negative budget limit.
8. **Negative Expense Amount**: A user attempts to add an expense with a negative amount value.
9. **Settings Prompt Hijacking**: A non-owner attempts to write system instructions to `app_settings` instructing G-House to ignore Hebrew instructions.
10. **Huge Body Flooding**: A user attempts to create a task title containing >100KB characters to trigger large read/write fees.
11. **Orphaned Registration Profile**: A user attempts to create a household member document for a non-authenticated uid.
12. **Plant Light Value Spoofing**: A user attempts to register a plant with light exposure value as `SUPER_SUNNY` which is outside allowed Hebrew enums (`נמוך` | `בינוני` | `גבוה`).

---

## 3. Test Runner
Below is a clean test design verifying all validation behaviors. Let's build and secure our rules Fortress to protect against these attacks.
