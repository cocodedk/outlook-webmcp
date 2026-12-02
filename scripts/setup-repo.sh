#!/bin/sh
# Applies merge settings and branch protection to main.
# Needs the gh CLI authenticated with admin rights on cocodedk/outlook-webmcp.
# Run once, AFTER the first CI run, so the status check name "verify" is registered.
set -eu

REPO=cocodedk/outlook-webmcp
BRANCH=main
CI_JOB=verify

gh api --method PATCH "/repos/$REPO" \
  -F allow_squash_merge=true \
  -F allow_merge_commit=false \
  -F allow_rebase_merge=false \
  -F delete_branch_on_merge=true >/dev/null
echo "Merge settings: squash only, head branches deleted on merge"

printf '{
  "required_status_checks": { "strict": true, "contexts": ["%s"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}' "$CI_JOB" | gh api --method PUT "/repos/$REPO/branches/$BRANCH/protection" --input - >/dev/null
echo "Branch protection on $BRANCH: PR required, 0 approvals, check '$CI_JOB', no force-push, no deletion"
