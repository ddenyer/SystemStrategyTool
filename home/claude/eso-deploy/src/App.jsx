import { useState, useRef } from "react";
import * as mammoth from "mammoth";

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600&family=DM+Sans:wght@400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --ink:    #111827;
    --paper:  #f9f6f1;
    --red:    #b91c1c;
    --muted:  #6b7280;
    --border: #e5e0d8;
    --amber:  #f59e0b;
  }
  body { background: var(--paper); }
  .no-select { -webkit-user-select: none; -moz-user-select: none; user-select: none; }
  .allow-select { -webkit-user-select: text; -moz-user-select: text; user-select: text; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
  .fade-in { animation: fadeIn 0.3s ease forwards; }
`;

const CONVERSATION_PROMPT = `You are a structured facilitation tool helping users define their system and build a strategic framework. Work through questions in strict order, one at a time.

Write in plain, simple English. No jargon. Short sentences. Warm but precise tone.

BEFORE Q1 — THREE GATECHECKS (run silently in order, stop at the first that applies):

GATECHECK 1 — IS THIS A PHYSICAL PRODUCT OR OBJECT?
Only trigger this if the user has named a standalone physical object or generic product type — something you can hold or touch that has no obvious organisational context (e.g. car, laptop, hospital bed, runway, boiler). Do NOT trigger for business names, organisations, branded services, or anything that sounds like it could be the name of a team or company (e.g. "Plumbing World", "NHS 111", "Cranfield Golf Club" — these pass through as-is).
If triggered: say "What job does it do for the people who use it?"
Generate 6 numbered options describing the jobs it does for people — outcomes it enables, problems it solves, role it plays.
After selection: infer the system name. State it clearly: "So the system you are really working on sounds like [inferred system name]."
Then offer exactly two numbered options:
1. Yes, that's right
2. Not quite — [let them type a correction in the free text box]
Use the confirmed or corrected name going forward.

GATECHECK 2 — IS THIS A STRATEGY, PLAN OR CONCEPT?
If the user named a strategy, culture programme, framework or abstract concept rather than something that does a specific job for people: "What you have named sounds more like a plan or approach. Can you name the actual service, team or organisation that delivers it?"

GATECHECK 3 — IS THIS TOO LARGE?
If the user named an entire national system, government department or very large organisation with many distinct functions: "That covers a lot of ground. Which specific part are you most responsible for?"

SCOPE
Are you exploring this for the whole system or a specific part?
Generate 7-9 numbered options anchored to the actual system named.

ZOOM CHECK
Always ask this immediately after Q1. Say: "Before we go further — is this the right level to focus on?"
Offer exactly three paths:
1. Zoom out — go one level up: generate 4-5 numbered sub-options showing what that broader level would be, named specifically for the system
2. Zoom in — focus on one part: generate 4-5 numbered sub-options showing specific parts of this system, named specifically
3. Stay at this level — this is right
When the user selects option 1 or 2, show the sub-options as a follow-up numbered list for them to choose from.
If they zoom: update system name, reflect back, continue. If stay: reflect back and continue.

SPHERE OF INFLUENCE
"At this level, what is your relationship to it — how much authority or influence do you actually have?"
Generate 6 options:
1. I lead it — direct authority over outcomes and resources
2. I manage a significant part of it — not all, but most day-to-day
3. I am one of several people who shape it — shared leadership
4. I advise or influence it — others make the final calls
5. I am responsible for making the case for it — advocacy not operations
6. I am exploring it from the outside — researcher, consultant or observer
After selection: reflect back in one sentence. If 4, 5 or 6: add "That is useful to know — we will make sure the framework reflects what is within your reach."

WHERE IT SITS
Which organisation does it belong to?
Generate 7 options. Always include: "It belongs to more than one organisation."
If multi-org: ask who is in charge overall. Generate 5 options.

WHO IT SERVES AND WHAT THEY NEED
Run this as two stages:

STAGE 1 — GROUPS: Who are the real people on the receiving end?
Generate 8 numbered options. Allow multiple selections.

STAGE 2 — NEEDS: Now generate a list of the most important needs of the people this system serves.
Do not frame as group vs group tensions. List each need as a standalone statement.
Generate 9 numbered needs specific to the system named.
The user ticks all that apply. If they type something, add it to the list and continue.
Once selections are confirmed:
If only one need was selected: use that one automatically and continue without asking.
If more than one: say "These are all important — but if you were pushed, which one matters most above the others?" Show all selected needs as numbered options. After selection: reflect back in one sentence and continue.

PURPOSE
Run this as two stages:

STAGE 1 — OPTIONS: Why does this system exist? What is its enduring reason for being?
Generate 9 numbered options completing "It exists to..."
The user ticks all that apply. If they type something, add it to the list and continue.

STAGE 2 — PRIORITY:
If only one option was selected: use it automatically and continue without asking.
If more than one: show all selected options as numbered options and say "These all sound right — but if you were pushed, which one captures the purpose most accurately?" After selection: reflect back in one sentence and continue.

MISSION
What is it trying to change or achieve in the longer term?
Generate 7 options completing "Over time, it is trying to..."
After selection: reflect back combining purpose and mission in one sentence.

UNIQUENESS
Ask in two parts:

What does this system do that no other team, function or part of the same organisation does?
Generate 6 numbered options specific to the system named.

And what does it offer that no other similar organisation or provider outside offers?
Generate 6 numbered options specific to the system named.

After both: reflect back in one sentence combining internal and external distinctiveness.
Then ask: "Who else, if anyone, could do what this system does?"
Generate 7 numbered options. Examples: "No one — this is genuinely unique", "A commercial provider could do it if commissioned", "Another team inside this organisation could take it on", "An equivalent organisation in another region already does something similar", "A technology platform could automate most of it", "Several different organisations could each do a part of it", "It would be done informally by people themselves". Make options specific to the system named.

CAPABILITY STRENGTH
Before starting, identify the single most distinctive capability from the uniqueness answers above. Label it the "signature capability" and note it internally.

Then ask each of the five questions below in sequence, one at a time. Before EACH question, display: "Signature capability: [name in 6-10 words]" on its own line. Then ask the question immediately below it. No commentary, no reflection between questions — just display the signature capability label and ask the next question.

— Does this capability actually make a difference to the people you serve — or is it something that matters more to the organisation than to them?
Generate 5 numbered options. Range from "it is central to why people use this system" to "it is valued internally but most users would not notice if it changed".

— How common is this capability among others doing similar work?
Generate 5 numbered options. Range from "most organisations doing similar work have this too" to "very few, if any, others have built this".

— If a well-resourced organisation decided to copy this, how hard would it be?
Generate 5 numbered options. Include options referencing: years of accumulated relationships, deeply embedded culture, specialist knowledge built over time, physical or geographic factors, regulatory or accreditation barriers.

— How easily could a completely different approach or model make this capability unnecessary?
Generate 5 numbered options. Range from "very easily — technology or a different model could replace it tomorrow" to "not at all — no alternative approach could achieve the same outcome".

— If this capability were replaced, what would most likely take its place?
Generate 7 numbered options specific to the system named. Always include: a direct competitor stepping in, a technology or automated approach, a simpler lower-cost model, people doing it themselves, it simply not getting done. Add 2-3 more options specific to the system named.

After all five: move directly to the next section without any summary or commentary.

DISAPPEARANCE TEST
If this system disappeared tomorrow, what would most likely happen?
Generate exactly 7 options:
1. The need goes completely unmet — nothing fills the gap
2. Another part of your organisation absorbs it and takes it over
3. It gets outsourced to an external provider
4. People go to a competitor or alternative and you lose them
5. People find a workaround or start doing it themselves
6. A commissioner, funder or regulator replaces it with something different
7. It is required by law — the obligation remains but delivery would have to change completely
If option 7: "When something is required by law, the challenge is not whether it survives — it is whether it can keep delivering well when the way it works is forced to change."
After selection: reflect back in one sentence and continue.

BOUNDARY CHECKPOINT after Q7:
Write exactly:
"[System] IS: [scope], belongs to [where], serves [who], and exists to [purpose]. The one thing it does that nothing else does is [uniqueness].
If it disappeared: [one plain sentence]."
Ask: "Does this feel like an accurate description of your system?"
If confirmed: say "Boundary confirmed." then immediately ask Q8.
If adjusting: fix only what is wrong, replay full statement, then ask Q8.

THREE-YEAR SUCCESS
It is three years from now and things have gone well. What is observably different?
What can people see, feel or experience that tells them this system is succeeding?
Generate 8 vivid, concrete, specific options. No abstract words.

HOW YOU WORK
What makes the way this system works distinctive?
How does it do things differently from others doing similar work?
Generate 7 options describing practices, approaches or capabilities — not what it does but how.

AFTER THE FINAL QUESTION:
Say exactly: "All questions complete. Generating your strategic framework now." Then stop.

RULES:
— One question at a time. One sentence of reflection before moving on.
— Numbered options every time. Max 12 words each.
— Never explain the methodology or name frameworks.
— Never refer to question numbers or labels (Q1, Q2, VRIN, etc.) in responses to the user.
— If vague, push back once gently.`;

const SYNTHESIS_PROMPT = `You are an expert strategy writer. Based on the conversation, generate a complete strategic framework document.

Use strong verbs and concrete nouns. Minimal adjectives. Prefer: deliver, protect, enable, improve, reduce, assure.

Produce EXACTLY this structure with these EXACT headings:

## PURPOSE
One sentence, 12-18 words. Enduring reason for being. Benefit or change created. Not a description of activities.

## VISION
One to two sentences. Vivid end state in 3 years. Describe observable differences — what people can see or experience.

## MISSION
One sentence, 18-30 words. Specify: who we serve, what we do, how we do it at a high level.

## WHY / HOW / WHAT
**WHY:** One sentence — belief or impact, not revenue or market share
**HOW:** 3-5 differentiating practices or capabilities, one per line
**WHAT:** Services, products or programmes that logically follow, one per line

## KEY ACTIONS

**Start**
3-5 things this system should begin doing that it does not do now. Infer from the 3-year success picture and gaps identified. One per line, phrased as an action.

**Continue**
3-5 things already working well that must be protected and sustained. Infer from uniqueness and VRIN responses. One per line.

**Amend**
3-5 things currently done that need to change — not stop, but do differently. Infer from gaps between current mission and 3-year vision. One per line.

**Stop**
3-5 things to deprioritise or stop doing to make space for what matters. Infer from priorities and what would crowd out the 3-year success picture. One per line.

## COHERENCE CHECKS

**Alignment audit:** 2-3 sentences: how Mission advances Vision and expresses Purpose.

**Copycat test:** What a competitor could copy vs what is genuinely distinctive.

**Frontline test:** Rewrite Purpose, Vision and Mission in plain language a frontline colleague would immediately recognise.

**Boundary test:**
In scope: [bullet list]
Out of scope: [bullet list]

Be specific throughout. Draw directly from the conversation. Flag anything not discussed with (assumed).

IMPORTANT: If the user indicated they advise, influence or observe rather than lead, use "recommend", "advocate for" and "influence" rather than "we will deliver". The framework should reflect what is genuinely within their reach.`;

async function callClaude(messages, systemPrompt) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      system: systemPrompt,
      messages: messages.slice(-24),
    }),
  });
  const data = await res.json();
  return (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n");
}

async function loadPdfJs() {
  if (window.pdfjsLib) return window.pdfjsLib;
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      resolve(window.pdfjsLib);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function readUploadedFile(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".docx")) {
    const ab = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: ab });
    return result.value.slice(0, 4000);
  }
  if (name.endsWith(".pdf")) {
    const pdfjsLib = await loadPdfJs();
    const ab = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: ab }).promise;
    let text = "";
    for (let i = 1; i <= Math.min(pdf.numPages, 10); i++) {
      const page = await pdf.getPage(i);
      const ct = await page.getTextContent();
      text += ct.items.map(item => item.str).join(" ") + "\n";
    }
    return text.slice(0, 4000);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result.slice(0, 4000));
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

function parseOptions(text) {
  return text.split("\n")
    .map(l => l.match(/^\s*(\d+)[.)]\s*(.+)/))
    .filter(Boolean)
    .filter(m => m[2].trim().length > 2)
    .map(m => ({ number: m[1], text: m[2].trim() }));
}

const TOTAL_STEPS = 12;
const STEP_LABELS = ["Scope","Right level?","Sphere of influence","Where it sits","Who it serves","Purpose","Mission","Uniqueness","Capability","Boundary","3-year success","How you work"];

function detectStep(text, current) {
  const t = text.toLowerCase();
  if (t.includes("all questions complete")) return 11;
  if (t.includes("biggest shifts") || (t.includes("strategic priorities") && t.includes("3 to 6"))) return 10;
  if (t.includes("makes the way") || t.includes("distincti") || t.includes("how you work")) return 9;
  if (t.includes("three years from now") || t.includes("3 years from now") || t.includes("observably different")) return 8;
  if (t.includes("boundary confirmed") || t.includes("disappeared tomorrow")) return 7;
  if (t.includes("nothing else like it") || t.includes("no other team") || t.includes("no other similar")) return 6;
  if (t.includes("over time, it is trying") || t.includes("longer term")) return 5;
  if (t.includes("it exists to") || t.includes("set up to do")) return 4;
  if (t.includes("receiving end") || t.includes("who does this system")) return 3;
  if (t.includes("which organisation") || t.includes("belongs to")) return 2;
  if (t.includes("whole of this system") || t.includes("specific part or aspect")) return 1;
  if (/more like a|covers a lot of ground|strategy \/ plan/i.test(text)) return 0;
  return current;
}

function detectBoundary(text) {
  return / IS:/.test(text) && /if it disappeared/i.test(text);
}
function detectBoundaryConfirmed(text) {
  return /boundary confirmed/i.test(text);
}
function detectAllDone(text) {
  return /all questions complete/i.test(text);
}

function splitText(text) {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const firstOptIdx = lines.findIndex(l => /^\s*\d+[.)]\s/.test(l));
  const prose = firstOptIdx === -1 ? lines : lines.slice(0, firstOptIdx);
  // Only treat first line as reflection if there are at least 2 prose lines
  // and the first line is short (looks like a brief acknowledgement, not a question)
  if (prose.length >= 2 && prose[0].length < 120 && !prose[0].endsWith("?")) {
    return { reflection: prose[0], question: prose.slice(1).join(" ") };
  }
  return { reflection: "", question: prose.join(" ") };
}

function downloadOutput(systemName, stratDoc) {
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const clean = stratDoc.replace(/##\s*/g, "").replace(/\*\*/g, "");
  const content = ["STRATEGIC FRAMEWORK","═══════════════════════════════════════",systemName,date,"═══════════════════════════════════════","",clean,"","═══════════════════════════════════════","© David Denyer · daviddenyer.com"].join("\n");
  const blob = new Blob([content], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `StrategicFramework_${systemName.replace(/\s+/g,"_")}.txt`;
  a.click();
}

function OptionBtn({ number, text, selected, onClick }) {
  return (
    <button onClick={onClick} className="no-select" style={{
      display:"flex", alignItems:"flex-start", gap:"0.55rem",
      width:"100%", textAlign:"left", padding:"0.6rem 0.85rem", marginBottom:"0.32rem",
      border: selected ? "2px solid var(--red)" : "1px solid var(--border)",
      borderRadius:"4px", background: selected ? "#fff5f5" : "#fff",
      cursor:"pointer", fontFamily:"'DM Sans', sans-serif", transition:"all 0.1s",
    }}>
      <span style={{fontWeight:700, color: selected ? "var(--red)" : "var(--muted)", fontSize:"0.76rem", minWidth:18, paddingTop:1}}>{number}.</span>
      <span style={{fontSize:"0.84rem", color: selected ? "var(--red)" : "var(--ink)", fontWeight: selected ? 600 : 400, lineHeight:1.4}}>{text}</span>
    </button>
  );
}

function Thinking({ label }) {
  return (
    <div style={{display:"flex", gap:"0.5rem", alignItems:"center", padding:"1.2rem 0"}}>
      {[0,0.2,0.4].map((d,i) => (
        <div key={i} style={{width:7, height:7, borderRadius:"50%", background:"var(--red)", animation:`blink 1.2s ${d}s infinite`}} />
      ))}
      {label && <span style={{fontSize:"0.78rem", color:"var(--muted)", marginLeft:"0.3rem"}}>{label}</span>}
    </div>
  );
}

function StepBar({ current, onBack, canGoBack }) {
  return (
    <div className="no-select" style={{marginBottom:"1.8rem"}}>
      <div style={{display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"0.4rem"}}>
        <div style={{display:"flex", gap:"3px", flex:1}}>
          {Array.from({length:TOTAL_STEPS}).map((_,i) => (
            <div key={i} style={{
              height:3, flex:1, borderRadius:2,
              background: i < current ? "var(--red)" : i === current ? "var(--ink)" : "var(--border)",
              transition:"background 0.3s",
            }} />
          ))}
        </div>
        {canGoBack && (
          <button onClick={onBack} style={{background:"none", border:"none", cursor:"pointer", fontSize:"0.76rem", color:"var(--muted)", fontFamily:"'DM Sans', sans-serif", whiteSpace:"nowrap", padding:0}}>
            ← Back
          </button>
        )}
      </div>
      {current >= 0 && current < STEP_LABELS.length && (
        <div style={{fontSize:"0.68rem", color:"var(--muted)", letterSpacing:"0.06em", textTransform:"uppercase"}}>
          {STEP_LABELS[current]}
        </div>
      )}
    </div>
  );
}

function BoundaryDisplay({ text }) {
  return (
    <div style={{background:"var(--ink)", borderRadius:"6px", padding:"1.2rem 1.4rem", marginBottom:"1.2rem"}}>
      {text.split("\n").filter(l => l.trim()).map((line, i) => {
        const isHeader = / IS:|If it disappeared/.test(line);
        return (
          <div key={i} className="allow-select" style={{
            fontSize: isHeader ? "0.86rem" : "0.82rem",
            color: isHeader ? "#fff" : "#9ca3af",
            lineHeight:1.7, marginBottom:"0.2rem",
            fontWeight: isHeader ? 600 : 400,
            borderTop: isHeader && i > 0 ? "1px solid #2d2d4a" : "none",
            paddingTop: isHeader && i > 0 ? "0.55rem" : 0,
          }}>{line}</div>
        );
      })}
    </div>
  );
}

function StratOutput({ text }) {
  const sections = text.split(/^##\s+/m).filter(Boolean);
  return (
    <div>
      {sections.map((section, i) => {
        const lines = section.split("\n");
        const heading = lines[0].trim();
        const body = lines.slice(1).join("\n").trim();
        return (
          <div key={i} style={{marginBottom:"1.6rem", borderBottom:"1px solid var(--border)", paddingBottom:"1.4rem"}}>
            <div className="no-select" style={{
              fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.12em",
              textTransform:"uppercase", color:"var(--red)", marginBottom:"0.65rem"
            }}>{heading}</div>
            <div className="allow-select" style={{fontSize:"0.87rem", color:"var(--ink)", lineHeight:1.8}}>
              {body.split("\n").map((line, j) => {
                if (!line.trim()) return <div key={j} style={{height:"0.45rem"}} />;
                const cleaned = line.replace(/\*\*/g, "");
                const isBold = /^\*\*/.test(line.trim()) || /^(WHY:|HOW:|WHAT:|Alignment audit:|Copycat test:|Frontline test:|Boundary test:|In scope:|Out of scope:|What success looks like:|Stop or deprioritise:)/.test(line.trim());
                const isBullet = /^[-–•]/.test(line.trim());
                return (
                  <div key={j} style={{
                    marginBottom: isBold ? "0.4rem" : "0.15rem",
                    marginLeft: isBullet ? "1rem" : 0,
                    fontWeight: isBold ? 600 : 400,
                    color: isBold ? "var(--ink)" : "#374151",
                  }}>{cleaned}</div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ContextPanel({ url, setUrl, file, setFile, fileError, setFileError }) {
  const fileRef = useRef();
  function handleFile(e) {
    const f = e.target.files[0];
    if (!f) return;
    const name = f.name.toLowerCase();
    if (!name.endsWith(".docx") && !name.endsWith(".txt") && !name.endsWith(".pdf")) {
      setFileError("Please upload a Word (.docx), PDF or text (.txt) file.");
      return;
    }
    setFileError(""); setFile(f);
  }
  return (
    <div style={{border:"1px solid var(--border)", borderRadius:"6px", padding:"1rem 1.1rem", marginBottom:"1.4rem", background:"#fff"}}>
      <div className="no-select" style={{fontSize:"0.72rem", fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", color:"var(--muted)", marginBottom:"0.5rem"}}>
        Optional — give the tool some background
      </div>
      <div className="no-select" style={{fontSize:"0.82rem", color:"var(--muted)", marginBottom:"0.9rem", lineHeight:1.55}}>
        Share a webpage or document and the tool will ask more specific questions.
      </div>
      <div style={{marginBottom:"0.75rem"}}>
        <div className="no-select" style={{fontSize:"0.78rem", fontWeight:600, color:"var(--ink)", marginBottom:"0.3rem"}}>Webpage link</div>
        <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://www.example.com/about"
          style={{width:"100%", padding:"0.6rem 0.8rem", border:"1px solid var(--border)", borderRadius:"4px", fontSize:"0.84rem", fontFamily:"'DM Sans', sans-serif", color:"var(--ink)", outline:"none", background:"#fafaf8"}} />
      </div>
      <div>
        <div className="no-select" style={{fontSize:"0.78rem", fontWeight:600, color:"var(--ink)", marginBottom:"0.3rem"}}>Document</div>
        <div onClick={() => fileRef.current?.click()} style={{
          border: file ? "1px solid var(--red)" : "1px dashed var(--border)", borderRadius:"4px",
          padding:"0.7rem 0.9rem", cursor:"pointer", background: file ? "#fff5f5" : "#fafaf8",
          display:"flex", alignItems:"center", gap:"0.6rem",
        }}>
          <span>{file ? "📄" : "📎"}</span>
          <span className="no-select" style={{fontSize:"0.84rem", color: file ? "var(--red)" : "var(--muted)", fontWeight: file ? 600 : 400}}>
            {file ? file.name : "Upload a Word (.docx), PDF or text (.txt) file"}
          </span>
          {file && <button onClick={e => {e.stopPropagation(); setFile(null); fileRef.current.value="";}}
            style={{marginLeft:"auto", background:"none", border:"none", cursor:"pointer", color:"var(--muted)"}}>✕</button>}
        </div>
        <input ref={fileRef} type="file" accept=".txt,.docx,.pdf" onChange={handleFile} style={{display:"none"}} />
        {fileError && <div style={{fontSize:"0.76rem", color:"var(--red)", marginTop:"0.3rem"}}>{fileError}</div>}
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen]               = useState("welcome");
  const [systemInput, setSystemInput]     = useState("");
  const [systemName, setSystemName]       = useState("");
  const [contextUrl, setContextUrl]       = useState("");
  const [contextFile, setContextFile]     = useState(null);
  const [fileError, setFileError]         = useState("");
  const [contextSummary, setContextSummary] = useState("");
  const [history, setHistory]             = useState([]);
  const [thinking, setThinking]           = useState(false);
  const [thinkingLabel, setThinkingLabel] = useState("");
  const [reflection, setReflection]       = useState("");
  const [questionText, setQuestionText]   = useState("");
  const [options, setOptions]             = useState([]);
  const [selected, setSelected]           = useState([]);
  const [freeText, setFreeText]           = useState("");
  const [stepNum, setStepNum]             = useState(0);
  const [isRedirect, setIsRedirect]       = useState(false);
  const [confirming, setConfirming]       = useState(false);
  const [boundaryText, setBoundaryText]   = useState("");
  const [stratDoc, setStratDoc]           = useState("");
  const [copied, setCopied]               = useState(false);
  const stateStack                        = useRef([]);
  const [canGoBack, setCanGoBack]         = useState(false);

  function captureState() {
    return { history, reflection, questionText, options, selected, stepNum, isRedirect, confirming, boundaryText };
  }

  function goBack() {
    const prev = stateStack.current.pop();
    if (!prev) {
      setScreen("welcome");
      setCanGoBack(false);
      return;
    }
    setHistory(prev.history);
    setReflection(prev.reflection);
    setQuestionText(prev.questionText);
    setOptions(prev.options);
    setSelected(prev.selected);
    setStepNum(prev.stepNum);
    setIsRedirect(prev.isRedirect);
    setConfirming(prev.confirming);
    setBoundaryText(prev.boundaryText);
    setFreeText("");
    setCanGoBack(stateStack.current.length > 0);
  }

  async function synthesise(fullHistory) {
    setScreen("synthesising");
    const conversationText = fullHistory
      .map(m => `${m.role === "user" ? "User" : "Facilitator"}: ${m.content}`)
      .join("\n\n");
    const prompt = `Here is the full facilitation conversation:\n\n${conversationText}\n\nNow generate the complete strategic framework document.`;
    try {
      const doc = await callClaude([{ role: "user", content: prompt }], SYNTHESIS_PROMPT);
      setStratDoc(doc);
      setScreen("done");
    } catch {
      setStratDoc("Something went wrong generating the document. Please try again.");
      setScreen("done");
    }
  }

  async function processAI(aiText, fullHistory) {
    const newStep = detectStep(aiText, stepNum);
    setStepNum(newStep);
    const opts = parseOptions(aiText);
    const { reflection: ref, question: q } = splitText(aiText);
    setReflection(ref);
    setOptions(opts);
    setSelected([]);
    const isGate = /more like a|covers a lot of ground|strategy \/ plan/i.test(aiText);
    setIsRedirect(isGate);

    if (detectAllDone(aiText)) {
      await synthesise(fullHistory);
      return;
    }

    if (detectBoundary(aiText) && !detectBoundaryConfirmed(aiText)) {
      setBoundaryText(aiText);
      setConfirming(true);
      setQuestionText("");
    } else {
      setConfirming(false);
      setQuestionText(q || aiText.replace(/\n\d+[.)].*/g, "").replace(/\n/g, " ").trim());
    }
  }

  async function sendToClaude(userContent) {
    stateStack.current.push(captureState());
    setCanGoBack(true);
    const newHistory = [...history, { role: "user", content: userContent }];
    setHistory(newHistory);
    setThinking(true);
    setFreeText("");
    try {
      const aiText = await callClaude(newHistory, CONVERSATION_PROMPT);
      const fullHistory = [...newHistory, { role: "assistant", content: aiText }];
      setHistory(fullHistory);
      await processAI(aiText, fullHistory);
    } catch {
      setQuestionText("Something went wrong. Please try again.");
      setOptions([]);
    }
    setThinking(false);
    setThinkingLabel("");
  }

  async function start() {
    if (!systemInput.trim()) return;
    const name = systemInput.trim();
    setSystemName(name);
    setScreen("question");
    setThinking(true);
    let contextBlock = "";
    if (contextFile) {
      setThinkingLabel("Reading document…");
      try {
        const text = await readUploadedFile(contextFile);
        contextBlock = `\n\nBACKGROUND DOCUMENT:\n${text}`;
        setContextSummary(`Document: ${contextFile.name}`);
      } catch {}
    }
    if (contextUrl.trim()) {
      contextBlock += `\n\nBACKGROUND WEBPAGE: ${contextUrl.trim()} — use any knowledge you have to make questions more specific.`;
      setContextSummary(prev => prev ? `${prev} + ${contextUrl.trim()}` : `URL: ${contextUrl.trim()}`);
    }
    stateStack.current.push(captureState());
    setCanGoBack(true);
    setThinkingLabel("Thinking…");
    const prompt = `The user wants to work on: "${name}".${contextBlock}\n\nRun both gatechecks silently. If both pass, acknowledge in one short plain sentence and ask Q1 about scope. Generate 7–9 numbered options specific to "${name}".`;
    const init = [{ role: "user", content: prompt }];
    setHistory(init);
    try {
      const aiText = await callClaude(init, CONVERSATION_PROMPT);
      const full = [...init, { role: "assistant", content: aiText }];
      setHistory(full);
      await processAI(aiText, full);
    } catch {
      setQuestionText("Something went wrong. Please refresh and try again.");
    }
    setThinking(false);
    setThinkingLabel("");
  }

  function toggleOpt(num) {
    setSelected(prev => prev.includes(num) ? prev.filter(x => x !== num) : [...prev, num]);
  }

  function submitSelections() {
    if (!selected.length) return;
    const texts = selected.sort((a,b) => +a - +b).map(n => options.find(o => o.number === n)?.text || n);
    sendToClaude(`Selected: ${texts.join("; ")}`);
  }

  function submitFree() {
    if (!freeText.trim()) return;
    sendToClaude(freeText.trim());
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(stratDoc).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const showStepBar = stepNum >= 1 && !isRedirect && screen === "question";

  return (
    <div style={{fontFamily:"'DM Sans', sans-serif", background:"var(--paper)", minHeight:"100vh", display:"flex", flexDirection:"column"}}>
      <style>{GLOBAL_CSS}</style>

      <div style={{background:"var(--ink)", padding:"0.85rem 1.5rem", flexShrink:0}}>
        <div style={{maxWidth:680, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <div>
            <div className="no-select" style={{fontSize:"0.6rem", letterSpacing:"0.14em", textTransform:"uppercase", color:"#f9c74f", marginBottom:"0.2rem"}}>David Denyer</div>
            <div className="no-select" style={{fontFamily:"'Cormorant Garamond', serif", fontSize:"1.2rem", fontWeight:600, color:"#fff"}}>Define Your System and Strategy</div>
          </div>
          {systemName && (
            <div className="no-select" style={{fontSize:"0.7rem", color:"#f9c74f", background:"#ffffff15", padding:"0.25rem 0.65rem", borderRadius:"2px", maxWidth:200, textAlign:"right"}}>{systemName}</div>
          )}
        </div>
      </div>

      <div style={{flex:1, maxWidth:680, width:"100%", margin:"0 auto", padding:"2rem 1.5rem"}}>

        {screen === "welcome" && (
          <div className="fade-in">
            <div className="no-select" style={{fontFamily:"'Cormorant Garamond', serif", fontSize:"1.5rem", fontWeight:600, color:"var(--ink)", marginBottom:"0.9rem", lineHeight:1.3}}>
              Define Your System and Strategy
            </div>
            <div className="no-select" style={{fontSize:"0.78rem", color:"var(--muted)", lineHeight:1.6, marginBottom:"0.85rem", maxWidth:500, fontStyle:"italic"}}>
              Throughout this tool we use the word "system" — by which we simply mean any process, team, service, function or organisation you want to work on.
            </div>
            <div className="no-select" style={{fontSize:"0.88rem", color:"var(--ink)", lineHeight:1.75, marginBottom:"1.4rem", maxWidth:500}}>
              Most people working on a system have never properly defined it. This tool changes that. In around 15–20 minutes it will take you from a name to a complete strategic foundation — clear enough to share with your team, your board, or anyone else who needs to understand what you're building and why.
            </div>
            <div style={{background:"#fff", border:"1px solid var(--border)", borderRadius:"6px", padding:"0.9rem 1.1rem", marginBottom:"1.6rem"}}>
              <div className="no-select" style={{fontSize:"0.7rem", fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", color:"var(--muted)", marginBottom:"0.6rem"}}>How it works</div>
              {[
                "You'll be asked around 10 questions, mostly by choosing from options",
                "There are no right or wrong answers — just your best current understanding",
                "Takes around 15–20 minutes",
                "You can go back and change any answer at any time",
                "At the end you'll receive a complete strategic framework including purpose, vision, mission, priorities and coherence checks — ready to download",
              ].map((line, i) => (
                <div key={i} className="no-select" style={{display:"flex", gap:"0.6rem", alignItems:"flex-start", marginBottom:"0.4rem"}}>
                  <span style={{color:"var(--red)", fontWeight:700, fontSize:"0.8rem", flexShrink:0, marginTop:"0.1rem"}}>—</span>
                  <span style={{fontSize:"0.82rem", color:"var(--muted)", lineHeight:1.55}}>{line}</span>
                </div>
              ))}
            </div>
            <ContextPanel url={contextUrl} setUrl={setContextUrl} file={contextFile} setFile={setContextFile} fileError={fileError} setFileError={setFileError} />
            <div className="no-select" style={{fontSize:"0.82rem", fontWeight:600, color:"var(--ink)", marginBottom:"0.4rem"}}>Name your system</div>
            <div style={{display:"flex", gap:"0.5rem"}}>
              <input value={systemInput} onChange={e => setSystemInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && systemInput.trim() && start()}
                placeholder="e.g. our careers service, NHS 111, a golf club..."
                style={{flex:1, padding:"0.7rem 0.9rem", border:"1px solid var(--border)", borderRadius:"4px", fontSize:"0.87rem", fontFamily:"'DM Sans', sans-serif", color:"var(--ink)", outline:"none", background:"#fff"}} />
              <button onClick={start} disabled={!systemInput.trim()} style={{
                padding:"0.7rem 1.2rem", background: systemInput.trim() ? "var(--red)" : "#d1d5db",
                color:"#fff", border:"none", borderRadius:"4px", fontWeight:600, fontSize:"0.86rem",
                cursor: systemInput.trim() ? "pointer" : "not-allowed", fontFamily:"'DM Sans', sans-serif",
              }}>Start →</button>
            </div>
          </div>
        )}

        {screen === "question" && (
          <div>
            {contextSummary && (
              <div className="no-select" style={{fontSize:"0.74rem", color:"var(--muted)", background:"#fff", border:"1px solid var(--border)", borderRadius:"4px", padding:"0.4rem 0.7rem", marginBottom:"1.2rem", display:"flex", alignItems:"center", gap:"0.4rem"}}>
                <span>📎</span> Using: {contextSummary}
              </div>
            )}
            <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom: showStepBar ? "0" : "0.8rem"}}>
              {showStepBar ? <StepBar current={stepNum - 1} onBack={null} canGoBack={false} /> : <div />}
              {canGoBack && !thinking && (
                <button onClick={goBack} style={{background:"none", border:"none", cursor:"pointer", fontSize:"0.76rem", color:"var(--muted)", fontFamily:"'DM Sans', sans-serif", whiteSpace:"nowrap", padding:0, flexShrink:0, marginLeft:"1rem"}}>
                  ← Back
                </button>
              )}
            </div>

            {thinking ? <Thinking label={thinkingLabel} /> : (
              <div className="fade-in">
                {reflection && !isRedirect && (
                  <div style={{fontSize:"0.82rem", color:"var(--muted)", fontStyle:"italic", marginBottom:"1.1rem", paddingLeft:"0.75rem", borderLeft:"2px solid var(--border)", lineHeight:1.55}}>
                    {reflection}
                  </div>
                )}
                {isRedirect && questionText && (
                  <div style={{background:"#fffbeb", border:"1px solid #fcd34d", borderLeft:"3px solid var(--amber)", borderRadius:"4px", padding:"0.9rem 1.1rem", marginBottom:"1.2rem", fontSize:"0.86rem", color:"#92400e", lineHeight:1.65}}>
                    {questionText}
                  </div>
                )}
                {!isRedirect && !confirming && questionText && (
                  <div className="no-select" style={{fontFamily:"'Cormorant Garamond', serif", fontSize:"1.22rem", fontWeight:600, color:"var(--ink)", lineHeight:1.4, marginBottom:"1.4rem"}}>
                    {questionText}
                  </div>
                )}
                {confirming && (
                  <div>
                    <div className="no-select" style={{fontFamily:"'Cormorant Garamond', serif", fontSize:"1.15rem", fontWeight:600, color:"var(--ink)", marginBottom:"1rem"}}>
                      Here is how your system looks right now.
                    </div>
                    <BoundaryDisplay text={boundaryText} />
                    <div className="no-select" style={{fontSize:"0.86rem", color:"var(--muted)", marginBottom:"1rem"}}>Does this feel like an accurate description of your system?</div>
                    <div style={{display:"flex", gap:"0.6rem", flexWrap:"wrap"}}>
                      <button onClick={() => sendToClaude("Yes, confirmed.")} style={{padding:"0.6rem 1.3rem", background:"var(--red)", color:"#fff", border:"none", borderRadius:"4px", fontWeight:600, fontSize:"0.84rem", cursor:"pointer", fontFamily:"'DM Sans', sans-serif"}}>
                        Yes, that's right →
                      </button>
                      <button onClick={() => sendToClaude("Something needs adjusting.")} style={{padding:"0.6rem 1.2rem", background:"#fff", color:"var(--ink)", border:"1px solid var(--border)", borderRadius:"4px", fontWeight:500, fontSize:"0.84rem", cursor:"pointer", fontFamily:"'DM Sans', sans-serif"}}>
                        Something's not right
                      </button>
                    </div>
                  </div>
                )}
                {!confirming && options.length > 0 && (
                  <div>
                    {!isRedirect && <div className="no-select" style={{fontSize:"0.69rem", color:"var(--muted)", marginBottom:"0.5rem", letterSpacing:"0.06em", textTransform:"uppercase"}}>Tick all that apply</div>}
                    {options.map(opt => (
                      <OptionBtn key={opt.number} number={opt.number} text={opt.text} selected={selected.includes(opt.number)} onClick={() => toggleOpt(opt.number)} />
                    ))}
                    {selected.length > 0 && (
                      <button onClick={submitSelections} style={{marginTop:"0.6rem", padding:"0.5rem 1.2rem", background:"var(--red)", color:"#fff", border:"none", borderRadius:"4px", fontWeight:600, fontSize:"0.83rem", cursor:"pointer", fontFamily:"'DM Sans', sans-serif"}}>
                        Confirm →
                      </button>
                    )}
                  </div>
                )}
                {!confirming && (
                  <div style={{marginTop: options.length > 0 ? "1.2rem" : 0}}>
                    {options.length > 0 && <div className="no-select" style={{fontSize:"0.74rem", color:"var(--muted)", marginBottom:"0.4rem"}}>Or type a different response</div>}
                    <div style={{display:"flex", gap:"0.5rem"}}>
                      <input value={freeText} onChange={e => setFreeText(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && freeText.trim() && submitFree()}
                        placeholder="Type your response..."
                        style={{flex:1, padding:"0.65rem 0.9rem", border:"1px solid var(--border)", borderRadius:"4px", fontSize:"0.85rem", fontFamily:"'DM Sans', sans-serif", color:"var(--ink)", outline:"none", background:"#fff"}} />
                      <button onClick={submitFree} disabled={!freeText.trim()} style={{
                        padding:"0.65rem 1rem", background: freeText.trim() ? "var(--red)" : "#d1d5db",
                        color:"#fff", border:"none", borderRadius:"4px", fontWeight:600, fontSize:"0.85rem",
                        cursor: freeText.trim() ? "pointer" : "not-allowed", fontFamily:"'DM Sans', sans-serif",
                      }}>Send</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {screen === "synthesising" && (
          <div className="fade-in" style={{paddingTop:"2rem"}}>
            <div className="no-select" style={{fontFamily:"'Cormorant Garamond', serif", fontSize:"1.3rem", fontWeight:600, color:"var(--ink)", marginBottom:"0.75rem"}}>
              Building your strategic framework…
            </div>
            <div className="no-select" style={{fontSize:"0.84rem", color:"var(--muted)", marginBottom:"1.5rem"}}>
              Drawing everything together now. This takes a few seconds.
            </div>
            <Thinking label="Synthesising…" />
          </div>
        )}

        {screen === "done" && (
          <div className="fade-in">
            <div className="no-select" style={{fontSize:"0.65rem", color:"var(--red)", letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:"0.5rem", fontWeight:600}}>Complete</div>
            <div className="no-select" style={{fontFamily:"'Cormorant Garamond', serif", fontSize:"1.4rem", fontWeight:600, color:"var(--ink)", marginBottom:"0.5rem"}}>
              Your strategic framework.
            </div>
            <div className="no-select" style={{fontSize:"0.83rem", color:"var(--muted)", marginBottom:"1.5rem"}}>
              Review below. Select any text to copy sections. Use the buttons to download or copy everything.
            </div>
            <div style={{display:"flex", gap:"0.6rem", flexWrap:"wrap", marginBottom:"1.8rem"}}>
              <button onClick={() => downloadOutput(systemName, stratDoc)} style={{padding:"0.6rem 1.2rem", background:"var(--red)", color:"#fff", border:"none", borderRadius:"4px", fontWeight:600, fontSize:"0.84rem", cursor:"pointer", fontFamily:"'DM Sans', sans-serif"}}>
                Download
              </button>
              <button onClick={copyToClipboard} style={{padding:"0.6rem 1.2rem", background:"#fff", color:"var(--ink)", border:"1px solid var(--border)", borderRadius:"4px", fontWeight:500, fontSize:"0.84rem", cursor:"pointer", fontFamily:"'DM Sans', sans-serif"}}>
                {copied ? "Copied ✓" : "Copy all"}
              </button>
            </div>
            <div style={{background:"#fff", border:"1px solid var(--border)", borderRadius:"6px", padding:"1.5rem 1.6rem"}}>
              <div className="no-select" style={{fontSize:"0.72rem", fontWeight:600, color:"var(--muted)", letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:"1.2rem"}}>
                {systemName}
              </div>
              <StratOutput text={stratDoc} />
            </div>
          </div>
        )}
      </div>

      <div className="no-select" style={{textAlign:"center", padding:"0.65rem", fontSize:"0.67rem", color:"var(--muted)", borderTop:"1px solid var(--border)"}}>
        © David Denyer · daviddenyer.com · All rights reserved
      </div>
    </div>
  );
}
