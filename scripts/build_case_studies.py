"""Build the case-study pages in work/ from index.html's shared header/footer.

Run from the repository root:  python3 scripts/build_case_studies.py
Edit the CASES list below to change the text, then run it again.
"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = (ROOT / "index.html").read_text(encoding="utf-8")
SITE = "https://souravhun27.github.io/portfolio/"


def block(start, end):
    a = INDEX.index(start)
    b = INDEX.index(end, a) + len(end)
    return INDEX[a:b]


def relink(fragment):
    fragment = re.sub(r'href="#(home|projects|about|resume)"', r'href="../#\1"', fragment)
    fragment = fragment.replace('href="assets/', 'href="../assets/').replace('src="assets/', 'src="../assets/')
    return fragment


SPRITE = block('<svg xmlns="http://www.w3.org/2000/svg" style="display:none">', "</svg>") if '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' in INDEX else block("<svg", "</svg>")
HEADER = relink(block('<header class="site-header">', "</header>"))
FOOTER = relink(block('<footer class="site-footer">', "</footer>"))
CSS_V = re.search(r'css/style\.css\?v=(\d+)', INDEX).group(1)
JS_V = re.search(r'js/main\.js\?v=(\d+)', INDEX).group(1)
ARROW = '<svg class="arrow" aria-hidden="true"><use href="#i-arrow"/></svg>'

CASES = [
    {
        "slug": "harbour", "num": "01", "name": "Harbour",
        "title": "Building &amp; Space Operations Platform",
        "sub": "A multi-tenant platform where residents report issues, managers assign them and staff resolve them, for hostels, co-living spaces and offices, without one organization ever seeing another's data.",
        "tags": ["React", "TypeScript", "FastAPI", "SQLAlchemy", "PostgreSQL", "Docker"],
        "demo": "https://harbour-0j6b.onrender.com/", "repo": "https://github.com/souravhun27/harbour",
        "stats": [("584", "Automated tests (463 pytest, 121 Vitest)"), ("6", "User access levels"), ("17", "Build phases")],
        "problem": [
            "Property organizations need one shared place where residents can report problems clearly and the people responsible can understand and progress that work.",
            "The hard part is that many organizations share the same system. A resident, staff member or manager must only ever see their own organization's rooms, requests and people, and that has to hold even when the frontend has a bug.",
        ],
        "flow": [
            ("React + TypeScript (Vite)", "Role-based dashboards, installable as a phone app, works from 320px wide"),
            ("FastAPI REST API (/api/v1)", "Argon2 passwords, signed JWT access tokens, rate-limited auth endpoints"),
            ("Service layer", "Server-side role checks and organization scoping on every request"),
            ("PostgreSQL via SQLAlchemy 2 + Alembic", "Composite foreign keys bind every record to one organization; versioned migrations"),
            ("Private storage, QR codes and email", "Attachments with MIME checks and SHA-256 de-duplication, room and asset QR codes, Brevo email"),
        ],
        "decisions": [
            ("Tenant isolation in the database, not just the UI", "Composite foreign keys tie rooms, requests, assignments, notes, bookings and notifications to the same organization, so a cross-organization link cannot even be stored."),
            ("Platform admin is not an organization role", "Platform administrators manage the platform but get a 403 on organization routes by design, which keeps the privacy wall simple to reason about."),
            ("Conflict-free bookings", "Bookings use half-open time intervals, reject overlapping pending or confirmed requests, and lock the room while checking. Local wall-clock times are stored as UTC, and daylight-saving gaps are rejected."),
            ("QR codes store only a token hash", "A scanned code resolves a room or asset for issue reporting, but owning a token is never treated as authorization."),
            ("Logout revokes every session", "Each user has a token version; logging out increments it, invalidating all outstanding tokens without a separate session store."),
            ("History is append-only", "Status changes, assignments and audit events are recorded as new rows, so the full timeline of a request is always available."),
        ],
        "results": [
            "584 automated tests (463 pytest, 121 Vitest), covering tenant isolation, role-based access and fresh-database migrations.",
            "Server-side access control across 6 user levels (role, building/floor scope, team), with least-busy routing of jobs to staff.",
            "Password reset with single-use hashed tokens, sliding-window rate limiting, security headers, and a startup check that refuses unsafe production settings.",
            "Backup and restore scripts with SHA-256 verification and path-traversal protection, a multi-stage Docker image running as a non-root user, and a free deployment on Render.",
        ],
        "limits": [
            "The audit log is append-only by API design; it is not tamper-proof.",
            "Last login, application errors and email delivery are not yet captured for operators.",
            "Next: a tamper-evident audit trail, operational monitoring, and real-time notifications.",
        ],
    },
    {
        "slug": "rogmitra", "num": "02", "name": "RogMitra.AI",
        "title": "Explainable Disease Prediction",
        "sub": "An explainable-AI app that suggests the most likely diseases from a patient's symptoms and shows why, how sure it is, and what to do next. Every model is trained from scratch on public data.",
        "tags": ["PyTorch", "Captum", "SHAP", "XGBoost", "Streamlit"],
        "demo": "https://rogmitra-ai-hun.streamlit.app/", "repo": "https://github.com/souravhun27/rogmitra-ai",
        "stats": [("92.0%", "Accuracy with half the symptoms removed"), ("0.041 &rarr; &asymp;0", "Calibration error (ECE)"), ("43", "Automated tests")],
        "problem": [
            "A symptom checker that only returns a disease name is not enough in healthcare. People need to know why the model thinks so, how sure it is, and when to stop and see a doctor.",
            "This is an academic project, not a medical device. The goal was to show explainable, honest AI on public data.",
        ],
        "flow": [
            ("Public Kaggle symptom dataset", "Cleaned and de-duplicated before a stratified 70/15/15 split"),
            ("Baselines and a PyTorch MLP", "Logistic Regression, Random Forest and XGBoost vs. an MLP trained with symptom dropout"),
            ("Temperature scaling", "Calibrates the MLP's probabilities on the validation set"),
            ("Explain, quantify, ask", "Integrated Gradients and SHAP, 30-pass Monte Carlo Dropout, and a follow-up question chosen to reduce uncertainty"),
            ("Safety layer and Streamlit app", "Rule-based red flags override the model; 4-page app with PDF reports"),
        ],
        "decisions": [
            ("De-duplicate before splitting", "93.8% of rows were duplicates (4,920 to 304). Removing them before the split stops identical patients appearing in both train and test, which would inflate accuracy."),
            ("Calibrate, because confident and wrong is worse", "Temperature scaling cut calibration error (ECE) from 0.041 to about 0, so a stated 80% means roughly 80%."),
            ("Train for missing symptoms", "Symptom-dropout augmentation keeps predictions stable when patients forget to mention symptoms: 92.0% accuracy with half the symptoms removed."),
            ("Show what would change the answer", "Counterfactuals such as “if you did not have chills, the top prediction would change”, and a follow-up question chosen by expected entropy reduction."),
            ("Safety rules beat the model", "Chest pain, breathing difficulty, stroke signs and similar red flags trigger an emergency banner regardless of the prediction."),
        ],
        "results": [
            "Compared the MLP against three baselines with 5-fold cross-validation, plus confusion matrices, ROC-AUC and calibration.",
            "Calibration error (ECE) cut from 0.041 to about 0; 92.0% accuracy kept with half the symptoms removed.",
            "Deployed as a 4-page Streamlit app with downloadable PDF reports, covered by 43 automated tests.",
            "Honest reading: the public dataset is clean and largely synthetic, and simple models score almost as well as the MLP. High accuracy reflects the dataset, not clinical reliability, so I added stricter novel-pattern and noisy-input tests.",
        ],
        "limits": [
            "Trained on a small, idealised dataset; it has never seen real patients and must not be used for medical decisions.",
            "Symptoms only: no age, history or test results, and no demographic data to audit fairness.",
            "Next: validation on de-identified clinical data with ethical approval, present/absent/unknown symptom input, conformal prediction for uncertainty, and clinician review of the red-flag rules.",
        ],
    },
    {
        "slug": "adshield", "num": "03", "name": "AdShield",
        "title": "Adversarial Attack, Detection &amp; Defence",
        "sub": "A web app that generates, detects and defends against adversarial attacks on image classifiers: tiny pixel changes, invisible to people, that make a neural network confidently wrong. Built at Hackaccino 3.0.",
        "tags": ["PyTorch", "timm", "Flask", "OpenCV"],
        "demo": "https://youtu.be/fIo1QrQHR6c", "repo": "https://github.com/souravhun27/adversarial-shield",
        "stats": [("100%", "Attacks detected, 0% false alarms"), ("97.6%", "Correct labels restored"), ("&epsilon; = 4/255", "PGD attack strength")],
        "problem": [
            "Image classifiers can be fooled by perturbations too small for a person to see. A standard model such as MobileNetV2 drops to about 0% accuracy under a strong attack.",
            "I wanted one tool that shows the whole story: how an attack is made, how to spot it, and how to recover the right answer.",
        ],
        "flow": [
            ("Generate", "FGSM, PGD and targeted PGD against MobileNetV2 (L∞, ε in 1/255 steps)"),
            ("Detect", "Feature squeezing (5-bit depth, 2×2 median, non-local means) plus a robust-model second opinion"),
            ("Defend", "Adversarially trained ConvNeXt-T (RobustBench) compared with JPEG and denoising purification"),
            ("Flask app", "JSON API and a vanilla-JS interface that runs fully offline after setup"),
        ],
        "decisions": [
            ("Keep ε in plain pixel units", "Every model takes [0, 1] images with normalisation inside the model, so ε = 4/255 means exactly 4 intensity levels."),
            ("Save attacks as real 8-bit PNGs", "Version 1 saved JPEGs, which partly erased the perturbation. Rounding to 8-bit and saving losslessly makes the attack survive re-upload."),
            ("Calibrate the detector on separate photos", "Thresholds are fitted on clean photos for about 5% false positives, and evaluation uses a different half."),
            ("Rebuilt v1 with established methods", "v1 used the wrong FGSM loss, a sharpness measure as a fake detector, and a Defend route that crashed on non-224×224 images. v2 replaced all three."),
        ],
        "results": [
            "On about 50 held-out photos, PGD (ε = 4/255) fooled MobileNetV2 on 100% of images.",
            "The detector flagged all of them with 0% false alarms.",
            "The adversarially trained ConvNeXt-T restored the correct label for 97.6%.",
            "For context, the robust model's published RobustBench numbers on ImageNet at ε = 4/255 are 72.7% clean accuracy and 49.5% under AutoAttack.",
        ],
        "limits": [
            "Detection assumes the attacker does not know about the detector; adaptive attacks can evade feature squeezing.",
            "The robust model is robust, not invincible: about 50% accuracy under the strongest standard attack, and less at larger ε.",
            "ImageNet classes only: photos of other things get the nearest ImageNet label.",
        ],
    },
    {
        "slug": "lumen", "num": "04", "name": "Lumen",
        "title": "Semantic Document Intelligence",
        "sub": "Paste or drop any document. Lumen finds what it is really about with transformer embeddings, maps its themes as an interactive constellation, writes a grounded brief, and answers questions with clickable citations.",
        "tags": ["FastAPI", "React", "ONNX", "RAG", "Gemini"],
        "demo": "https://lumen-sjc5.onrender.com/", "repo": "https://github.com/souravhun27/lumen",
        "stats": [("~5&times;", "Smaller image with ONNX"), ("260&nbsp;MB", "Peak RAM in lean mode"), ("BM25 + Dense", "Hybrid RAG retrieval")],
        "problem": [
            "Long documents are slow to understand, and most AI summarisers are a single library call that cannot show where an answer came from.",
            "I wanted a full NLP and GenAI pipeline built from first principles, with answers you can check against the source, running entirely on free tiers.",
        ],
        "flow": [
            ("Text processing", "Cleaning, sentence splitting, sentence-aware chunking with overlap, PDF/TXT/MD parsing"),
            ("Embeddings", "BAAI/bge-small-en-v1.5 via fastembed on ONNX Runtime (CPU, no PyTorch)"),
            ("Keyphrases and themes", "POS-pattern candidates, MMR re-ranking, Ward clustering and a PCA map"),
            ("Retrieval", "Dense + BM25 search fused with Reciprocal Rank Fusion, plus context compression"),
            ("LLM layer and React UI", "Gemini, Groq or Claude streamed over Server-Sent Events; local fallbacks when no key is set"),
        ],
        "decisions": [
            ("ONNX over PyTorch", "fastembed runs the same BGE model without installing torch, so the image is roughly 5× smaller and cold starts on free hardware take seconds."),
            ("MMR for diverse keyphrases", "Plain top-k returns near-duplicates such as “galaxy” and “galaxies”. MMR trades relevance against redundancy with one λ, exposed as the Diversity slider."),
            ("Hybrid retrieval", "Embeddings blur exact names, codes and numbers, and BM25 misses paraphrases. Reciprocal Rank Fusion merges both rankings without calibrating their scores."),
            ("Graceful degradation", "Every GenAI feature has a local fallback, such as an extractive summary and retrieval-only answers, so the demo never breaks."),
            ("Lean mode for 512 MB hosts", "The POS tagger is replaced by word lists distilled from the Brown corpus, and scikit-learn by a short NumPy Ward clustering, cutting peak RAM from about 1 GB to 260 MB."),
        ],
        "results": [
            "About 5× smaller image by using ONNX embeddings instead of PyTorch.",
            "Peak RAM of about 260 MB in lean mode (measured on a 60k-character document), so it runs on a free 512 MB host.",
            "Hovering a keyphrase highlights it on the map, in the ranked list and in the source text at the same time; chat answers cite passages you can click.",
        ],
        "limits": [
            "Lean mode caps input at 60k characters and keeps 8 documents in memory for chat.",
            "Free LLM tiers have tight token limits, so long documents are compressed before summarisation.",
            "The free host sleeps after 15 minutes idle, so the first request can take about a minute.",
        ],
    },
]


def li_pairs(pairs):
    return "\n".join(f"            <li><strong>{t}</strong><span>{d}</span></li>" for t, d in pairs)


def page(c, nxt):
    tags = "".join(f"<li>{t}</li>" for t in c["tags"])
    stats = "".join(f"<li><b>{v}</b><span>{l}</span></li>" for v, l in c["stats"])
    flow = "\n".join(f"            <li><b>{t}</b><span>{d}</span></li>" for t, d in c["flow"])
    problem = "\n".join(f"            <p>{p}</p>" for p in c["problem"])
    results = "\n".join(f"            <li><span style=\"color:var(--ink)\">{r}</span></li>" for r in c["results"])
    limits = "\n".join(f"            <li><span style=\"color:var(--ink)\">{r}</span></li>" for r in c["limits"])
    plain_title = html.escape(html.unescape(c["title"]), quote=True)
    desc = html.escape(html.unescape(c["sub"]), quote=True)
    demo_label = "Watch demo" if "youtu" in c["demo"] else "Live Demo"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script>document.documentElement.classList.add('js');try{{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;}}catch(e){{}}</script>
  <title>{c['name']} — {plain_title} · Sourav</title>
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0c0c0c" media="(prefers-color-scheme: dark)">
  <meta name="color-scheme" content="light dark">
  <meta property="og:type" content="article">
  <meta property="og:title" content="{c['name']} — {plain_title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="{SITE}assets/images/project-{c['slug']}-1600.webp">
  <meta property="og:url" content="{SITE}work/{c['slug']}.html">
  <link rel="canonical" href="{SITE}work/{c['slug']}.html">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="../assets/images/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="../assets/images/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&amp;family=DM+Serif+Display&amp;display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/style.css?v={CSS_V}">
</head>
<body>
{SPRITE}

<a class="skip-link" href="#main">Skip to content</a>

<div class="page">

  {HEADER}

  <main id="main" class="cs">
    <a class="cs-back" href="../#projects"><svg class="arrow" aria-hidden="true"><use href="#i-arrow"/></svg> All projects</a>

    <header class="cs-head">
      <p class="cs-kicker">Case study {c['num']} / 04</p>
      <h1 class="serif cs-title">{c['name']}</h1>
      <p class="cs-sub">{c['sub']}</p>
      <ul class="tags" aria-label="Technologies">{tags}</ul>
      <div class="project-actions">
        <a class="btn btn-dark" href="{c['demo']}" target="_blank" rel="noopener noreferrer">{demo_label} {ARROW}</a>
        <a class="btn btn-soft" href="{c['repo']}" target="_blank" rel="noopener noreferrer">GitHub {ARROW}</a>
      </div>
    </header>

    <figure class="shot cs-shot"><img src="../assets/images/project-{c['slug']}-1600.webp" srcset="../assets/images/project-{c['slug']}-800.webp 800w, ../assets/images/project-{c['slug']}-1600.webp 1600w" sizes="(min-width: 1140px) 1092px, calc(100vw - 32px)" alt="{c['name']} banner: {plain_title}" width="1600" height="900" decoding="async"></figure>
    <ul class="stats" aria-label="Key results">{stats}</ul>

    <section class="cs-section reveal">
      <h2 class="serif"><span class="cs-num">01</span>The problem</h2>
      <div class="cs-body">
{problem}
      </div>
    </section>

    <section class="cs-section reveal">
      <h2 class="serif"><span class="cs-num">02</span>My approach</h2>
      <div class="cs-body">
        <ol class="flow" aria-label="How it fits together">
{flow}
        </ol>
      </div>
    </section>

    <section class="cs-section reveal">
      <h2 class="serif"><span class="cs-num">03</span>Key decisions</h2>
      <div class="cs-body">
        <ul class="cs-list">
{li_pairs(c['decisions'])}
        </ul>
      </div>
    </section>

    <section class="cs-section reveal">
      <h2 class="serif"><span class="cs-num">04</span>Results</h2>
      <div class="cs-body">
        <ul class="cs-list">
{results}
        </ul>
      </div>
    </section>

    <section class="cs-section reveal">
      <h2 class="serif"><span class="cs-num">05</span>Limitations &amp; next steps</h2>
      <div class="cs-body">
        <ul class="cs-list">
{limits}
        </ul>
        <p class="cs-note">More detail, setup steps and the full evaluation are in the <a href="{c['repo']}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">GitHub README</a>.</p>
      </div>
    </section>

    <nav class="cs-next" aria-label="Next case study">
      <p class="cs-kicker">Next case study</p>
      <a href="{nxt['slug']}.html">{nxt['name']} {ARROW}</a>
    </nav>
  </main>

  {FOOTER}
</div>

<button class="scroll-btn" id="scroll-btn" type="button" aria-label="Scroll to next section"><svg aria-hidden="true"><use href="#i-chevrons"/></svg></button>

<script src="../js/main.js?v={JS_V}" defer></script>
</body>
</html>
"""


def main():
    out = ROOT / "work"
    out.mkdir(exist_ok=True)
    for i, c in enumerate(CASES):
        nxt = CASES[(i + 1) % len(CASES)]
        (out / f"{c['slug']}.html").write_text(page(c, nxt), encoding="utf-8")
        print("wrote", f"work/{c['slug']}.html")


if __name__ == "__main__":
    main()
