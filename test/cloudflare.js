// Copyright the Shelf contributors
// SPDX-License-Identifier: MIT

import { registerHooks } from "node:module";

const source = `
  export class DurableObject {
    constructor(ctx, env) { Object.assign(this, { ctx, env }); }
  }
  export class EmailMessage {
    constructor(from, to, raw) { Object.assign(this, { from, to, raw }); }
  }
`;

registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith("cloudflare:")
      ? { url: specifier, shortCircuit: true }
      : next(specifier, context),
  load: (url, context, next) =>
    url.startsWith("cloudflare:")
      ? { format: "module", source, shortCircuit: true }
      : next(url, context),
});
