-- ============================================================================
-- Migration 001: Webhook Recovery Locking, Backoff, and Permanent Failure Flag
-- Run this migration ONCE in your Neon SQL Editor (do NOT rerun db/donations.sql).
-- ============================================================================

ALTER TABLE paystack_webhook_events
  ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS next_retry_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS is_permanent_failure BOOLEAN NOT NULL DEFAULT FALSE;

-- Index supporting bounded recovery queries for pending or retryable failed events.
CREATE INDEX IF NOT EXISTS idx_webhook_events_recovery
  ON paystack_webhook_events (processing_status, is_permanent_failure, next_retry_at, locked_until, received_at ASC);

