-- Partial unique indexes: enforce uniqueness only among non-soft-deleted rows.
-- This replaces the old Laravel app's ".del.<timestamp>" suffix hack for freeing
-- up UID/mobile/email values on soft delete.

CREATE UNIQUE INDEX "users_userUid_active_key" ON "users" ("userUid") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "users_email_active_key" ON "users" ("email") WHERE "deletedAt" IS NULL;

CREATE UNIQUE INDEX "clients_clientUid_active_key" ON "clients" ("clientUid") WHERE "deletedAt" IS NULL;
CREATE UNIQUE INDEX "clients_mobile_active_key" ON "clients" ("mobile") WHERE "deletedAt" IS NULL;

CREATE UNIQUE INDEX "leads_leadUid_active_key" ON "leads" ("leadUid") WHERE "deletedAt" IS NULL;

CREATE UNIQUE INDEX "insurance_policies_policyUid_active_key" ON "insurance_policies" ("policyUid") WHERE "deletedAt" IS NULL;

CREATE UNIQUE INDEX "mutual_funds_mfUid_active_key" ON "mutual_funds" ("mfUid") WHERE "deletedAt" IS NULL;
