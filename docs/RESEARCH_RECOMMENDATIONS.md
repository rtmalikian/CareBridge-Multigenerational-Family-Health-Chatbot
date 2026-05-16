# CareBridge Research-Based Improvement Recommendations

_Date: 2026-05-16_

## 1) Product Themes to Double Down On

CareBridge's strongest differentiator is culturally-aware, multigenerational care mediation. Improvements should prioritize:
- Family role-aware communication (caregiver vs elder decision-maker)
- Maternal/newborn/child pathway support
- Safety-first advice with escalation for urgent cases
- Low-literacy and multilingual UX

## 2) Datasets to Consider

### A. Public Health and Population-Level Datasets
1. **DHS Program (Demographic and Health Surveys)**
   - Use for regional baseline statistics, indicator priors, and country-level personalization defaults.
   - Key domains: antenatal care, childhood illness, immunization, diarrhea treatment, maternal and child nutrition.
   - Notes: registration is required; datasets are available for academic/research use.

2. **WHO Maternal/Newborn Coverage & MCA Data Portals**
   - Use for evidence-backed care pathway metrics and intervention coverage benchmarking.
   - Helps calibrate recommendations and explain care priorities by region.

3. **WHO SMART Guideline Digital Adaptation Kits (DAKs)**
   - Use as machine-readable source for clinical/business rules (ANC/PNC, family planning, immunization, child health).
   - Strong fit for transforming narrative guideline content into software decision support logic.

### B. Clinical and Knowledge Datasets
4. **SNOMED CT / ICD-10 / LOINC / RxNorm mappings**
   - Normalize symptoms, observations, conditions, and medication language in multilingual contexts.

5. **Open biomedical literature corpora (PubMed indexed guidance summaries)**
   - Build retrieval index for explainable recommendation grounding.

## 3) NLP/AI Implementation Strategy

### A. Architecture
- Keep an orchestrator pattern where LLM is generation-only and policy engine is enforcement-only.
- Introduce retrieval-augmented generation (RAG) with region/culture-specific policy documents.

### B. NLP Components
1. **Intent + Risk Classifier**
   - Multi-label classes: informational, follow-up care, urgent symptoms, psychosocial distress.
   - Escalation policy if emergency confidence crosses threshold.

2. **Medical NER + Normalization**
   - Extract symptoms/medications/timelines from user text.
   - Map entities to standard vocabularies for robust clinical checks.

3. **Cultural Pragmatics Layer**
   - Role-conditioned tone and framing templates.
   - Detect preferred deference style (e.g., elder-inclusive framing).

4. **Translation Quality Guardrails**
   - Back-translation checks for high-risk outputs.
   - Glossary lock for critical terms (dose, timing, danger signs).

5. **Recommendation Verifier**
   - Rule-based checks for contraindications, dosage hallucinations, certainty language, and unsafe substitutions.

## 4) Security and Compliance Recommendations

1. **Data minimization by default**
   - Persist only structured facts required for care continuity.

2. **Consent granularity**
   - Separate consents for AI processing, family sharing, and external referral.

3. **Prompt and response audit trails**
   - Hash user IDs, version policy IDs, and track model + prompt template version.

4. **PHI tokenization service**
   - Replace direct identifiers with reversible tokens stored in secure vault.

5. **Regional compliance profile**
   - Configurable controls for HIPAA/GDPR/local data residency expectations.

## 5) Evaluation and Monitoring

### Offline Eval Suite
- Clinical safety violations per 1,000 interactions
- Cultural appropriateness rubric score
- Translation fidelity for danger-sign language
- Recommendation usefulness (human raters)

### Online Monitoring
- Emergency escalation precision/recall
- Fallback frequency by model/provider
- User trust and adherence metrics by family role

## 6) Suggested Roadmap (Next 8 Weeks)

1. **Weeks 1-2:** Build RAG corpus using WHO SMART DAK + curated local guidance.
2. **Weeks 3-4:** Add intent/risk classifier and policy verifier service.
3. **Weeks 5-6:** Add role-aware memory + cultural template engine.
4. **Weeks 7-8:** Run multilingual safety evals and pilot with community health workers.

## 7) High-Impact Immediate Tasks

- Replace static translation dictionary with testable term glossary and translation QA.
- Implement structured emergency triage card with locale-specific emergency contact guidance.
- Build human-in-the-loop review queue for high-risk recommendations.
