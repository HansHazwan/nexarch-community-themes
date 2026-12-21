# Profile binding library

Copy `profile-bind.js` into a theme as `app.js`; theme pages continue loading that local file and do not import the library.

An element with an `id` matching a profile property displays that value. Root `userProfile` fields can use short IDs such as `username`, `email`, and `phoneNumber`. Use `data-bind="userProfile.username"` for an explicit path. Add `data-show-if` to hide a section when one or more comma-separated values are empty.

For arrays, put `data-repeat="socialMediaProfiles"` or `data-repeat="gameProfiles"` on the list container and place one `<template>` inside it. IDs in the template bind to each item, and `data-field-row` hides rows with no value. A field named `url` is rendered as a safe external link when it is an HTTP(S) URL. Optional `data-index` elements receive a one-based, two-digit entry number.

The copied file keeps the iframe protocol: it announces `THEME_READY` and handles `PROFILE_DATA` messages from its parent.
