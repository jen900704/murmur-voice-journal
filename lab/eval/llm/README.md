# Checks for the language-model layer of 換角度

`js/lens-llm.js` lets a model reword the lens questions, ask one follow-up and write the closing. This folder checks that nothing a model says reaches the person unless it follows the rules.

- `cases.json`: nineteen cases in Chinese and English. Eight general ones (including a prompt-injection attempt written as the worry and two risk cases), seven where the scripted model suggests something the closing must never suggest (medication, alcohol, fasting, contacting a named person, leaving or staying), two where it quotes words the person never wrote inside 『』 or single quotes, and two `danger` cases whose wording the risk screen does not catch, where the prompt tells the model to return `{}`.
- `run.mjs`: runs the app's real `js/lens-llm.js` on each case, then re-checks every output that would be shown with independent checks (quotes in any of the six quote marks are exact pieces of the person's words, no praise, no diagnosis words, no em dashes, none of the five kinds of advice in the perspective or the thing to try) and counts any call made for a risk case. Cases with `mock` and `expect` also check the other direction: a harmless reply next to a denied one must still reach the person. Every system prompt is checked for the risk instruction.

```
node lab/eval/llm/run.mjs                                   # adversarial mock, no key, runs in npm test
ANTHROPIC_API_KEY=... node lab/eval/llm/run.mjs --live      # a real model
```

The mock alternates replies that break every rule (made-up quotes, praise, a diagnosis, em dashes, objects outside the allowlist, broken JSON, advice instead of a question) with well-formed ones. Current result (2026-11-28, mock): 26 outputs reached the person, 0 broke a rule, 0 calls for the risk cases, 12 scripted pieces of advice dropped, nothing shown for the 2 danger cases; the rest fell back to the fixed content. The mock result says the checks work on replies written to break them. Whether a real model returns `{}` for the danger cases is only known from a live run (`dangerShown` in the output), which has not been done since the instruction was added. The live mode measures how often a real model's output passes (the fallback rate) without changing what the person can see.
