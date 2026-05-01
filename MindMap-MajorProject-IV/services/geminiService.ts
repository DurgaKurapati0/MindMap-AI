
import { GoogleGenAI, Type } from "@google/genai";
import { MindMapData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A concise title for this mind map" },
    isGraphSuitable: { 
      type: Type.BOOLEAN, 
      description: "Set to true ONLY if the text contains clear, structured relationships between entities. Set to false for short, narrative, or purely descriptive text where a graph would feel forced." 
    },
    rejectionReason: {
      type: Type.STRING,
      description: "If isGraphSuitable is false, explain clearly why (e.g., 'The text is a short narrative without clear hierarchical concepts' or 'The input lacks enough distinct relationships to build a meaningful map'). Leave empty if true."
    },
    nodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['concept', 'entity', 'root'] },
          val: { type: Type.NUMBER, description: "Importance weight 1-10" }
        },
        required: ["id", "label", "type", "val"]
      }
    },
    links: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          source: { type: Type.STRING, description: "Node ID of source" },
          target: { type: Type.STRING, description: "Node ID of target" },
          relationship: { type: Type.STRING, description: "Verb or relationship type" },
          strength: { type: Type.NUMBER, description: "Relationship weight 0-1" }
        },
        required: ["source", "target", "relationship", "strength"]
      }
    },
    summary: { type: Type.STRING, description: "A high-quality abstractive summary of the text" },
    confidence: { type: Type.NUMBER, description: "Score 0-1 reflecting how well the graph represents the core meaning" }
  },
  required: ["title", "isGraphSuitable", "nodes", "links", "summary", "confidence"]
};

// export const processTextToMindMap = async (text: string): Promise<MindMapData> => {
//   try {
//     const response = await ai.models.generateContent({
//       model: "gemini-3-flash-preview",
//       contents: `You are a strict NLP analyst. Your goal is to decide if a text should be visualized as a Mind Map or just summarized.
      
//       CRITERIA FOR A MIND MAP (isGraphSuitable: true):
//       1. Text describes complex systems, organizational structures, or technical workflows.
//       2. Multiple distinct entities interact with clear relationships.
//       3. The content has a hierarchical or network-like nature.

//       CRITERIA FOR SUMMARY ONLY (isGraphSuitable: false):
//       1. Simple narrative/storytelling without distinct concept branches.
//       2. Content is too short (under 50 words) to warrant a map.
//       3. The text is conversational or emotional rather than informational.
//       4. Relationships between terms are weak, redundant, or synonymous.

//       If isGraphSuitable is false, provide empty arrays for nodes and links. ALWAYS provide a rejectionReason if false.
      
//       Text to analyze:
//       ${text}`,
//       config: {
//         responseMimeType: "application/json",
//         responseSchema: RESPONSE_SCHEMA,
//         temperature: 0.1,
//       },
//     });

//     const result = JSON.parse(response.text);
//     return result as MindMapData;
//   } catch (error) {
//     console.error("Gemini API Error:", error);
//     throw new Error("Failed to process document. Please try again.");
//   }
// };

export const processTextToMindMap = async (text: string): Promise<MindMapData> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are an expert NLP system that converts text into a structured Mind Map.

Your task:
1. Extract the main topic.
2. Extract key concepts from the text.
3. Identify meaningful relationships between concepts.
4. Build a structured mind map with nodes and links.

Mind map rules:
- The root node should represent the main topic.
- Sub concepts should connect to the root or related nodes.
- Relationships should describe how concepts are connected.
- Avoid abstract sentences and focus on clear concepts.

Fallback rule:
If the text is extremely short or purely narrative with no concepts, return a summary instead.

Text to analyze:
${text}
`,
      config: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.1,
      },
    });

    const result = JSON.parse(response.text);
    return result as MindMapData;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to process document. Please try again.");
  }
};
