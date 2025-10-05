
import { GoogleGenAI, Type } from "@google/genai";
import { Deal, KnowledgeArticle, Meeting, PerformanceData } from '../types';

// This is a placeholder for a real API key, which should be stored in environment variables.
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    strengths: {
      type: Type.ARRAY,
      description: "List of key strengths for this deal.",
      items: { type: Type.STRING },
    },
    risks: {
      type: Type.ARRAY,
      description: "List of potential risks or challenges for this deal.",
      items: { type: Type.STRING },
    },
    next_steps: {
      type: Type.ARRAY,
      description: "List of suggested next steps to move the deal forward.",
      items: { type: Type.STRING },
    },
  },
  required: ["strengths", "risks", "next_steps"],
};

export const getDealAnalysis = async (deal: Deal) => {
  if (!API_KEY) {
    throw new Error("Gemini API key not configured.");
  }
  
  try {
    const prompt = `
      Analyze the following sales deal and provide a summary of its strengths, risks, and suggested next steps.
      
      Deal Title: ${deal.title}
      Company: ${deal.companyName}
      Value: $${deal.value}
      Current Stage: ${deal.stage}
      Expected Close Date: ${deal.closeDate}
      Last Contact Date: ${deal.lastContact}
      Deal Notes: "${deal.notes}"
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.5,
      },
    });
    
    return response.text;
  } catch (error) {
    console.error("Error fetching deal analysis from Gemini:", error);
    throw new Error("Failed to get analysis from AI. Please check your API key and network connection.");
  }
};

const emailSchema = {
  type: Type.OBJECT,
  properties: {
    subject: { type: Type.STRING, description: "A compelling and professional subject line for the email." },
    body: { type: Type.STRING, description: "The full body of the email, formatted professionally with line breaks. Use \\n for new lines." },
  },
  required: ["subject", "body"],
};

export const getAIEmailSuggestion = async (deal: Deal, objective: string) => {
  if (!API_KEY) {
     throw new Error("Gemini API key not configured.");
  }
  
  try {
    const prompt = `
      Generate a professional sales email for the following deal.
      
      Deal Title: ${deal.title}
      Company: ${deal.companyName}
      Value: $${deal.value}
      Current Stage: ${deal.stage}
      Deal Notes: "${deal.notes}"

      The objective of this email is: "${objective}".

      Keep the tone professional, concise, and action-oriented. Return a JSON object with 'subject' and 'body'.
    `;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: emailSchema,
        temperature: 0.7,
      },
    });
    
    return response.text;
  } catch (error) {
    console.error("Error fetching email suggestion from Gemini:", error);
    throw new Error("Failed to get email suggestion from AI.");
  }
};

const healthScoreSchema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.INTEGER, description: "A health score from 0 to 100 for the deal." },
    details: { type: Type.STRING, description: "A brief, one-sentence explanation for the score." },
  },
  required: ["score", "details"],
};

export const getDealHealthScore = async (deal: Deal) => {
    if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }
    try {
        const prompt = `
            Analyze this sales deal and provide a health score from 0 (very unlikely to close) to 100 (very likely to close).
            Consider the deal value, stage, probability, notes, and time since last contact.
            Provide the score and a brief justification.

            Deal Title: ${deal.title}
            Value: $${deal.value}
            Stage: ${deal.stage}
            Probability: ${deal.probability}%
            Last Contact: ${deal.lastContact}
            Notes: "${deal.notes}"
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: healthScoreSchema,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching deal health score:", error);
        throw new Error("Failed to get health score from AI.");
    }
};


const teamInsightsSchema = {
  type: Type.OBJECT,
  properties: {
    key_observation: { type: Type.STRING, description: "A single, most important observation about the team's performance." },
    positive_trend: { type: Type.STRING, description: "A key positive trend or strength." },
    area_for_improvement: { type: Type.STRING, description: "A key risk or area for improvement." },
    recommendation: { type: Type.STRING, description: "A single, actionable recommendation for the sales manager." },
  },
  required: ["key_observation", "positive_trend", "area_for_improvement", "recommendation"],
};


export const getTeamPerformanceInsights = async (deals: Deal[]) => {
    if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }

    try {
        const dealsSummary = deals.map(d => ({
            value: d.value,
            stage: d.stage,
            ownerId: d.ownerId,
            reason: d.reason,
            competitors: d.competitors,
        }));

        const prompt = `
            Analyze the following sales team deal data. Provide a key observation, a positive trend,
            an area for improvement, and one actionable recommendation for a sales manager.
            Be concise and data-driven in your analysis.

            Deal Data: ${JSON.stringify(dealsSummary, null, 2)}
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: teamInsightsSchema,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching team insights:", error);
        throw new Error("Failed to get team insights from AI.");
    }
};

const forecastSchema = {
    type: Type.OBJECT,
    properties: {
        projected_revenue: { type: Type.INTEGER, description: "The forecasted revenue for the next month." },
        confidence: { type: Type.STRING, description: "A confidence level for the forecast (e.g., High, Medium, Low)." },
        reasoning: { type: Type.STRING, description: "A brief explanation for the forecast." },
    },
    required: ["projected_revenue", "confidence", "reasoning"],
};

export const getSalesForecast = async (historicalData: PerformanceData[]) => {
    if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }

    try {
        const prompt = `
            Analyze the following historical monthly sales revenue data. Based on trends, seasonality, and recent performance,
            provide a sales forecast for the upcoming month.
            
            Historical Data (last 6 months): ${JSON.stringify(historicalData)}
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: forecastSchema,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching sales forecast:", error);
        throw new Error("Failed to get sales forecast from AI.");
    }
};


const leadScoreSchema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.INTEGER, description: "A lead score from 0 to 100 based on the deal's potential quality." },
    justification: { type: Type.STRING, description: "A brief, one-sentence explanation for the score." },
  },
  required: ["score", "justification"],
};

export const getLeadScore = async (deal: Deal) => {
    if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }
    try {
        const prompt = `
            Analyze this new sales lead and provide a lead score from 0 (low quality) to 100 (high quality).
            Consider the deal value, company name, and title. High-value deals from well-known companies should score higher.
            Provide the score and a brief justification.

            Deal Title: ${deal.title}
            Company Name: ${deal.companyName}
            Value: $${deal.value}
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: leadScoreSchema,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching lead score:", error);
        throw new Error("Failed to get lead score from AI.");
    }
};

// New Sales Rep Features

const nextBestActionSchema = {
    type: Type.OBJECT,
    properties: {
        action: { type: Type.STRING, description: "The single most impactful next action to take." },
        justification: { type: Type.STRING, description: "A brief, one-sentence explanation for why this is the best next action." },
    },
    required: ["action", "justification"],
};

export const getNextBestAction = async (deal: Deal) => {
    if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }
    try {
        const prompt = `
            Analyze the following sales deal and determine the single next best action to increase the probability of closing.
            Consider the deal stage, notes, and last contact date.
            
            Deal Title: ${deal.title}
            Company: ${deal.companyName}
            Value: $${deal.value}
            Current Stage: ${deal.stage}
            Deal Notes: "${deal.notes}"
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: nextBestActionSchema,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching next best action:", error);
        throw new Error("Failed to get next best action from AI.");
    }
};

export const getAccountSummary = async (contactName: string, deals: Deal[]) => {
    if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }
    try {
        const prompt = `
            Summarize the current business relationship with ${contactName} based on their associated deals.
            Provide a concise, one-paragraph summary covering the status of open deals, past outcomes (if any), and overall account health.

            Associated Deals: ${JSON.stringify(deals.map(d => ({ title: d.title, stage: d.stage, value: d.value })))}
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching account summary:", error);
        throw new Error("Failed to get account summary from AI.");
    }
}

const meetingPrepSchema = {
    type: Type.OBJECT,
    properties: {
        talking_points: { type: Type.ARRAY, items: { type: Type.STRING } },
        key_questions: { type: Type.ARRAY, items: { type: Type.STRING } },
        objective: { type: Type.STRING },
    },
    required: ["talking_points", "key_questions", "objective"],
};

export const getMeetingPrepNotes = async (meeting: Meeting, deal?: Deal) => {
     if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }
    try {
        const prompt = `
            Generate briefing notes for an upcoming sales meeting.
            
            Meeting Title: ${meeting.title}
            Participants: ${meeting.participants.join(', ')}
            Associated Deal: ${deal ? `${deal.title} ($${deal.value}, Stage: ${deal.stage})` : 'N/A'}
            Deal Notes: "${deal?.notes || 'No deal notes available.'}"

            Provide a primary objective for the meeting, 3 key talking points, and 3 key questions to ask.
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: meetingPrepSchema,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching meeting prep notes:", error);
        throw new Error("Failed to get meeting prep from AI.");
    }
}

const battlecardSchema = {
    type: Type.OBJECT,
    properties: {
        our_strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        their_weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        key_differentiators: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ["our_strengths", "their_weaknesses", "key_differentiators"],
};

export const generateBattlecard = async (competitorName: string, knowledgeBaseArticle?: KnowledgeArticle) => {
    if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }
    try {
        const prompt = `
            Generate a concise sales battlecard for handling the competitor: ${competitorName}.
            Use the provided internal knowledge base article if available.

            Knowledge Base Info: "${knowledgeBaseArticle?.content || 'No specific info available.'}"

            Provide our key strengths against them, their likely weaknesses, and 3 key differentiators to mention to the customer.
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: battlecardSchema,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error generating battlecard:", error);
        throw new Error("Failed to generate battlecard from AI.");
    }
}

export const generateCallScript = async (deal: Deal, objective: string) => {
    if (!API_KEY) {
        throw new Error("Gemini API key not configured.");
    }
    try {
        const prompt = `
            Generate a structured sales call script.
            
            Deal: ${deal.title} ($${deal.value})
            Company: ${deal.companyName}
            Call Objective: ${objective}

            Provide an opening line, a line stating the purpose, 3 key questions to ask, and a closing statement.
            Format the output with markdown for readability.
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error generating call script:", error);
        throw new Error("Failed to generate call script from AI.");
    }
};
