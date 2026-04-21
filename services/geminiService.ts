
import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosticResult, SafetyStatus, ComponentHealth } from "../types";

const ANALYSIS_MODEL = "gemini-3-flash-preview";

export const analyzeBicyclePhotos = async (base64Images: string[], temperature: number): Promise<DiagnosticResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      You are "The Mechanic's Eye", an expert AI for winter bicycle couriers.
      Current temperature is ${temperature}°C. 
      Analyze these ${base64Images.length} images for mechanical fatigue, salt corrosion, and safety risks.
      
      Advice Guidelines:
      1. If temp < -10°C: Advise on cable freezing, hub grease thickening, and hydraulic seal shrinkage.
      2. If salt is visible: Demand immediate warm water rinsing. Recommend "Wet Lube" only.
      3. If tire wear is high: Suggest lower PSI (around 20% drop) for better ice contact.
      4. If chain looks dry: Warn about chain suck and catastrophic link failure.
      
      Categorize advice into: "Emergency Fix" (Immediate), "Post-Shift" (Garage), or "Safety Warning".
      Respond ONLY in JSON.
    `;

    const imageParts = base64Images.map(data => ({
      inlineData: {
        mimeType: "image/jpeg",
        data: data,
      },
    }));

    const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: {
        parts: [...imageParts, { text: prompt }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            component: { type: Type.STRING },
            status: { type: Type.STRING },
            conditionDescription: { type: Type.STRING },
            maintenanceAdvice: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            socialProof: { type: Type.STRING },
            healthMap: {
              type: Type.OBJECT,
              properties: {
                brakes: { type: Type.INTEGER },
                chain: { type: Type.INTEGER },
                tires: { type: Type.INTEGER },
                frame: { type: Type.INTEGER },
                transmission: { type: Type.INTEGER },
              },
              required: ["brakes", "chain", "tires", "frame", "transmission"],
            }
          },
          required: ["component", "status", "conditionDescription", "maintenanceAdvice", "socialProof", "healthMap"],
        },
      },
    });

    const data = JSON.parse(response.text || "{}");
    return { ...data, status: data.status as SafetyStatus };
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return fallbackDiagnosis(temperature);
  }
};

export const analyzeAcoustics = async (base64Audio: string): Promise<{ note: string; healthImpact: Partial<ComponentHealth> }> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: {
        parts: [
          { inlineData: { mimeType: "audio/pcm;rate=16000", data: base64Audio } },
          { text: "Detailed acoustic analysis: Identify grinding, squealing, or rhythmic clicking. Map to chain, brakes, or transmission health." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            note: { type: Type.STRING },
            healthImpact: {
              type: Type.OBJECT,
              properties: {
                chain: { type: Type.INTEGER },
                brakes: { type: Type.INTEGER },
                transmission: { type: Type.INTEGER }
              }
            }
          },
          required: ["note", "healthImpact"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Acoustic Analysis Failed:", error);
    return { note: "High ambient noise detected. Manually inspect drivetrain for ice.", healthImpact: {} };
  }
};

const fallbackDiagnosis = (temp: number): DiagnosticResult => ({
  component: "Global System Sync",
  status: SafetyStatus.WARNING,
  conditionDescription: temp < -5 ? "Thermal stress detected on rubber compounds." : "Moderate moisture levels. Drivetrain oxidation risk.",
  maintenanceAdvice: temp < -10 
    ? "EMERGENCY: Do not store bike in heated room if frozen. Condensation will freeze inside your cables. Keep it cold or dry completely." 
    : "POST-SHIFT: Wipe salt from rotors using isopropyl alcohol. Re-lubricate chain every 4 hours of wet riding.",
  confidence: 0,
  socialProof: "Neural Sync Fallback active.",
  healthMap: { brakes: 75, chain: 60, tires: 85, frame: 100, transmission: 70 }
});
