# Product specialist ("Ask LeadCommand")

An on-site assistant that answers visitor questions **only from verified, published information**.
It appears on `/faq` and `/pricing`.

## Grounding
The knowledge base is built at deploy time (`site/worker/knowledge.ts`) from:
- `publicCapabilities()` — production and rolling-out capabilities only;
- `PLANS`, `USAGE`, `FOUNDING` — always labelled *proposed* while `PRICING_STATUS = 'proposed'`;
- the general FAQ (`site/src/data/faq.ts`) and the product-page FAQs.

Nothing else is available to it — no product database, no internal documents.

## Modes
| Mode | Default | How it answers |
|---|---|---|
| `retrieval` | **Yes** | Deterministic keyword retrieval; returns the best verified passage verbatim with its source page. Below a confidence threshold it says it has no verified answer and offers `/demo` or `/contact`. No external calls, no cost. |
| `llm` | No | Off unless `SPECIALIST_MODE=llm` **and** an `ANTHROPIC_API_KEY` secret are set. Claude answers from the same knowledge base, must reply `NO_VERIFIED_ANSWER` when it isn't covered, and any dollar figure or percentage not found verbatim in the knowledge base causes the answer to be discarded in favour of the retrieval answer. The knowledge base is prompt-cached. Server-side refusal fallback is enabled. |

## Safety and abuse controls
- Same-origin requests only; 500-character question limit; 20 questions per 10 minutes per hashed IP.
- Questions are logged (question, matched source, mode, grounded flag, hashed IP) to improve coverage.
  The privacy policy draft must mention this before launch.
- Unit tests assert the knowledge base contains no internal material and that invented figures are rejected.

## Maintaining it
Add or edit answers in `faq.ts`, product-page FAQs, or the capability registry — never in the worker.
Review `specialist_log` rows where `grounded = 0` to find questions worth answering.
