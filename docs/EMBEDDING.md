# Embedding and distribution

Use `/embed/` for the original embed generator or `/publisher/` for tool cards, channel profiles, publisher kits and manual implementation briefs. The same route and engine serve standalone and `?embed=1`. Generated links use validated campaign labels and a fixed intended production domain. Verify hostname and all ancestor origins before distributing. Default CSP does not allow arbitrary partner hosts. For those hosts, use linked artwork or standalone links until deliberately allowlisted and tested.

Publisher Wix profiles use a responsive maximum width of 940px and maximum height of 1200px as Capability Lab starting defaults. These values are not universal Wix platform limits. Non-Wix profiles retain configurable heights. Community profile output is link-only. Every iframe snippet includes a standalone link fallback.

Generated iframe HTML includes `allow="clipboard-write"` for Markdown copy. Use the same attribute on an existing HTML embed if the host permits it. Browser permissions and host sandbox settings still apply. If copy fails, open the Markdown preview to select the text or use the standalone link.

Recommended placements:

- Private vs Public ChatGPT Plugins article → `/distribution/?embed=1`.
- AI Agents & Automation Lab → linked `/business-case/`.
- The Funding Agency Blueprint → `/discover/` or `/value/` standalone link.
- Funding partners → `/business-case/`, with manual handoff to specialized guardrails and funding preparation resources.
- Wix pages → iframe HTML or site embed if available. Confirm group surfaces separately; use link fallback by default.

The Publisher Distribution Center records only a bounded local list of event type, tool ID, channel ID and UTC day in browser local storage. It does not transmit events or include assessment values, contact details or partner IDs.

## Optional parent resize listener

The tool sends only `type`, `path` and `height` to a verified parent origin (derived from referrer). Host script must validate origin, source and path. Do not accept wildcard messages. The Wix editor may not allow a custom host listener; fixed height and scrolling remain valid fallbacks.

```js
const frame = document.querySelector('#capabilitylab-frame');
window.addEventListener('message', event => {
  const url = new URL(frame.src);
  if (event.origin !== url.origin || event.source !== frame.contentWindow) return;
  const data = event.data;
  if (data?.type !== 'CAPABILITYLAB_EMBED_HEIGHT' || data.path !== url.pathname ||
      !Number.isInteger(data.height) || data.height < 100 || data.height > 30000) return;
  frame.height = data.height + 8;
});
```

Add `id="capabilitylab-frame"` to the relevant iframe. Use one listener per intended frame, and verify actual sandbox and ancestor chain. No assessment inputs are transmitted by this protocol. Storage and downloads are often partitioned or restricted in iframes. Open standalone or export/import locally.
