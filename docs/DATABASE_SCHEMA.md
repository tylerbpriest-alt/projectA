# CrisisComs database schema

Prisma schema: `apps/api/prisma/schema.prisma`.

## Entity overview

| Area | Models | Notes |
|------|--------|------|
| Auth | `User` | `externalAuthId` stores **Supabase Auth** `user.id`. `isSuperAdmin` gates the platform owner (compare email to `SUPER_ADMIN_EMAIL` in app). |
| Plans | `Plan` | Super Admin edits rows (`slug` FREE / STANDARD / PREMIUM). **Stripe later:** sync price and limits from Stripe Products/Prices or mirror checkout. |
| Tenancy | `Company`, `CompanyMembership` | **Single source of truth** for org membership in Postgres. Roles: `COMPANY_ADMIN`, `EDITOR`, `VIEWER`. |
| Playbook metadata | `Playbook`, `PlaybookFlag` | Company-scoped flags; new playbooks point at the seeded “Needs Approval” flag. |
| Builder tree | `PlaybookNode` | Adjacency list + `nodeType` (`EVENT`, `QUESTION`, `BRANCH`, `ACTION_STEP`). Rich text in `bodyRich`. |
| Step approvals | `ActionStepApproval` | Rows per `(action node, approval team)` when `needApprovals` is true. **“Approval Needed” / “Approved”** step badges are **computed in the app** from these rows (not stored columns). |
| Templates | `Template`, `TemplateNode` | Super-admin masters; copying to a company creates `Playbook` + `PlaybookNode` (+ approval rows). |
| Post-incident | `PostIncidentSummary` | One-to-one with `Playbook`. PDF export is app-layer. |
| Invites | `Invitation` | Pending user invites from Settings. |

## Grandfathering

`Company.effectivePlaybookLimit` and `Company.effectiveUserLimit` are **snapshots** taken when the company is assigned a plan or upgrades in Settings. When Super Admin edits `Plan.playbookLimit` / `Plan.userLimit`, **existing companies keep their effective limits** until they change plan (at which point you refresh snapshots from the current `Plan` row). **Stripe later:** set snapshots from webhook payload or subscription item quantity.

## Free tier auto-delete

`Playbook.lastActivityAt` is updated on meaningful edits/opens. A scheduled job deletes **non-upgraded** Free-plan playbooks past inactivity (product rule: 30 days). **Stripe later:** if subscription lapses, webhook can trigger the same job or archive instead of delete.

## ER diagram (high level)

```mermaid
erDiagram
  User ||--o{ CompanyMembership : has
  Company ||--o{ CompanyMembership : has
  Company }o--|| Plan : uses
  Company ||--o{ PlaybookFlag : defines
  Company ||--o{ ApprovalTeam : defines
  Company ||--o{ Playbook : owns
  Playbook }o--o| PlaybookFlag : tagged
  Playbook }o--o| Template : copiedFrom
  Playbook ||--o{ PlaybookNode : tree
  PlaybookNode ||--o{ PlaybookNode : parentChild
  PlaybookNode ||--o{ ActionStepApproval : approvals
  ApprovalTeam ||--o{ ActionStepApproval : forTeam
  User ||--o{ ActionStepApproval : approvedBy
  Playbook ||--o| PostIncidentSummary : summary
  Template ||--o{ TemplateNode : tree
  TemplateNode ||--o{ TemplateNode : parentChild
  Company ||--o{ Invitation : invites
  User ||--o{ Invitation : invitedBy
```

## Indexes

Common paths are indexed: `CompanyMembership` by `userId`, `Playbook` by `companyId` and soft-delete, `PlaybookNode` by `playbookId` and parent, invitations by `companyId` / `email`.
