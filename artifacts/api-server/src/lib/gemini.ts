import { GoogleGenAI } from "@google/genai";

let _genAI: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!_genAI) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not set. Set it in your project secrets.");
    }
    _genAI = new GoogleGenAI({ apiKey: key });
  }
  return _genAI;
}

export const ADVISORY_MODEL = "gemini-2.0-flash";

export function buildAdvisoryPrompt(inputData: Record<string, unknown>): string {
  const {
    farmName, country, region, farmSizeHectares, soilType, waterSource, farmingMethod,
    cropType, cropVariety, plantingDate, growthStage, areaUnderCropHectares,
    symptomsDescription, affectedAreaPercent, symptomOnsetDate,
    observedPestsOrDiseases, additionalObservations,
    temperatureMinCelsius, temperatureMaxCelsius, rainfallLast30DaysMm,
    humidityPercent, irrigationMethod, lastFertilizerType, lastFertilizerDate,
    lastFertilizerAmountKgPerHa, advisoryGoals, urgencyLevel, preferredLanguage,
    additionalContext,
  } = inputData as Record<string, string | number | string[]>;

  const goals = Array.isArray(advisoryGoals) ? advisoryGoals : [];
  const pests = Array.isArray(observedPestsOrDiseases) ? observedPestsOrDiseases : [];

  return `You are AgriAdvisor, an expert agricultural advisory AI. Analyze this farm situation and return ONLY valid JSON — no text before or after.

FARM SITUATION:
- Farm: ${farmName || "Not specified"}, ${region ? region + ", " : ""}${country}
- Farm Size: ${farmSizeHectares} hectares | Soil: ${String(soilType).replace(/_/g, " ")} | Water: ${String(waterSource).replace(/_/g, " ")} | Method: ${String(farmingMethod).replace(/_/g, " ")}
- Crop: ${cropType}${cropVariety ? " (" + cropVariety + ")" : ""} | Planted: ${plantingDate} | Stage: ${String(growthStage).replace(/_/g, " ")} | Area: ${areaUnderCropHectares} ha
- Symptoms: ${symptomsDescription}
- Affected area: ${affectedAreaPercent}% | Onset: ${symptomOnsetDate}
- Observed pests/diseases: ${pests.length > 0 ? pests.join(", ") : "None specified"}
${additionalObservations ? "- Additional: " + additionalObservations : ""}
- Temperature: ${temperatureMinCelsius}–${temperatureMaxCelsius}°C | Rainfall (30d): ${rainfallLast30DaysMm}mm | Humidity: ${humidityPercent}%
- Irrigation: ${String(irrigationMethod).replace(/_/g, " ")}
${lastFertilizerType ? `- Last fertilizer: ${lastFertilizerType}, ${lastFertilizerDate}, ${lastFertilizerAmountKgPerHa} kg/ha` : "- No recent fertilizer recorded"}
- Advisory goals: ${goals.map((g: string) => String(g).replace(/_/g, " ")).join(", ")}
- Urgency: ${urgencyLevel} | Language: ${preferredLanguage}
${additionalContext ? "- Context: " + additionalContext : ""}

Return ONLY this JSON structure:
{
  "diagnosis": {
    "primary": "most likely diagnosis",
    "secondary": ["other possibility 1", "other possibility 2"],
    "confidence": "high|medium|low",
    "reasoning": "2-3 sentence diagnostic reasoning"
  },
  "severity": {
    "rating": 1,
    "label": "Low — Monitoring Only",
    "economic_impact_assessment": "brief impact assessment"
  },
  "immediate_actions": [
    {"action": "action to take NOW", "reason": "why urgent", "method": "how to do it"}
  ],
  "short_term_actions": [
    {"action": "action within 1-2 weeks", "timing": "when", "method": "how"}
  ],
  "long_term_actions": [
    {"action": "next season or long-term action", "benefit": "expected benefit"}
  ],
  "product_recommendations": [
    {
      "type": "fungicide|pesticide|herbicide|fertilizer|biological|cultural_practice|irrigation",
      "product_name": "generic/active ingredient name",
      "application_rate": "specific dosage",
      "application_method": "how to apply",
      "frequency": "how often",
      "pre_harvest_interval_days": null,
      "safety_precautions": "PPE and handling",
      "alternatives": ["alternative 1"]
    }
  ],
  "fertilization_schedule": {
    "current_deficiencies_suspected": ["deficiency"],
    "recommended_npk": "N:P:K ratio and rate",
    "application_timing": "when to apply",
    "method": "application method",
    "soil_amendment_suggestions": ["suggestion"]
  },
  "irrigation_guidance": {
    "recommended_frequency": "how often",
    "quantity_per_application": "how much",
    "method_optimization": "tips",
    "stress_indicators_to_watch": ["indicator"]
  },
  "harvest_guidance": null,
  "preventive_measures": [
    {"measure": "specific preventive action", "timing": "when to implement"}
  ],
  "monitoring_plan": {
    "frequency": "inspection frequency",
    "what_to_monitor": ["what to check"],
    "action_thresholds": ["when to escalate"]
  },
  "expected_outcomes": {
    "with_treatment": "expected outcome with treatment",
    "without_treatment": "expected outcome without",
    "recovery_timeline": "how long to see improvement"
  },
  "local_resources": [
    {"type": "extension_office|input_supplier|laboratory|helpline|digital_resource", "description": "what it helps with", "general_availability": "where available"}
  ],
  "disclaimer": "This advisory is for educational purposes. Consult a local agronomist for final decisions.",
  "advisory_summary": "3-5 sentence plain-language summary for a farmer"
}`;
}

export function buildFollowupPrompt(
  originalAdvisory: Record<string, unknown>,
  inputData: Record<string, unknown>,
  question: string
): string {
  const diagnosis = (originalAdvisory?.diagnosis as Record<string, unknown>)?.primary || "Not available";
  const severity = (originalAdvisory?.severity as Record<string, unknown>)?.rating || "Unknown";

  return `You are AgriAdvisor. A farmer has a follow-up question about their crop advisory.

ORIGINAL CONTEXT:
- Crop: ${inputData?.cropType || "Unknown"}, Stage: ${inputData?.growthStage || "Unknown"}
- Location: ${inputData?.country || "Unknown"}
- Primary Diagnosis: ${diagnosis}
- Severity Rating: ${severity}/4

FARMER'S QUESTION: "${question}"

Answer this specific question precisely. Reference the original advisory where relevant.
- Be specific and practical for this farm context
- Use clear language suitable for a farmer
- 100-400 words maximum
- Format with Markdown (bullet points, **bold key terms**)
- Do not repeat the full advisory — focus only on answering the question`;
}

export async function generateAdvisory(
  inputData: Record<string, unknown>
): Promise<{ output: Record<string, unknown>; markdown: string; model: string; tokens: number; latencyMs: number }> {
  const start = Date.now();
  const prompt = buildAdvisoryPrompt(inputData);

  const response = await genAI.models.generateContent({
    model: ADVISORY_MODEL,
    contents: prompt,
    config: {
      temperature: 0.3,
      topP: 0.85,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
    },
  });

  const latencyMs = Date.now() - start;
  const text = response.text ?? "";
  let output: Record<string, unknown> = {};

  try {
    output = JSON.parse(text);
  } catch {
    output = { raw: text, parse_error: true };
  }

  const diagnosisSummary = (output.diagnosis as Record<string, unknown>)?.primary as string || "";
  const markdown = buildMarkdown(output, diagnosisSummary);

  return {
    output,
    markdown,
    model: ADVISORY_MODEL,
    tokens: response.usageMetadata?.totalTokenCount ?? 0,
    latencyMs,
  };
}

export async function generateFollowupAnswer(
  question: string,
  originalAdvisory: Record<string, unknown>,
  inputData: Record<string, unknown>
): Promise<{ answer: string; model: string }> {
  const prompt = buildFollowupPrompt(originalAdvisory, inputData, question);

  const response = await genAI.models.generateContent({
    model: ADVISORY_MODEL,
    contents: prompt,
    config: {
      temperature: 0.5,
      maxOutputTokens: 4096,
    },
  });

  return {
    answer: response.text ?? "Unable to generate answer.",
    model: ADVISORY_MODEL,
  };
}

function buildMarkdown(output: Record<string, unknown>, diagnosisSummary: string): string {
  const lines: string[] = [];

  const diagnosis = output.diagnosis as Record<string, unknown> | undefined;
  const severity = output.severity as Record<string, unknown> | undefined;

  if (diagnosis) {
    lines.push(`## Diagnosis\n\n**${diagnosis.primary}**\n\n${diagnosis.reasoning}`);
    if (Array.isArray(diagnosis.secondary) && diagnosis.secondary.length > 0) {
      lines.push(`\n**Other possibilities:** ${(diagnosis.secondary as string[]).join(", ")}`);
    }
  }

  if (severity) {
    lines.push(`\n## Severity: ${severity.label} (${severity.rating}/4)\n\n${severity.economic_impact_assessment}`);
  }

  const immediateActions = output.immediate_actions as Array<Record<string, string>> | undefined;
  if (Array.isArray(immediateActions) && immediateActions.length > 0) {
    lines.push(`\n## Immediate Actions\n`);
    immediateActions.forEach((a) => {
      lines.push(`**${a.action}**\n- Why: ${a.reason}\n- How: ${a.method}`);
    });
  }

  const summary = output.advisory_summary as string | undefined;
  if (summary) {
    lines.push(`\n## Summary\n\n${summary}`);
  }

  return lines.join("\n");
}
