---
"@dcl/crypto-middleware": minor
---

Add `rejectCanonicalField(field, ...values)`, a composable `metadataValidator` predicate that refuses a request whose metadata `field` holds one of `values`, and passes an absent field through.

It is the deny-list counterpart to `requireCanonicalField` and a generalization of `rejectIfSigner`, which is now implemented in terms of it with identical behaviour. Like the other validators it rejects a non-canonical or folded-key value rather than comparing it, so a re-spelled key or value cannot read as absent.
