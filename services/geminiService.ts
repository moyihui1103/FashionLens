
import { GoogleGenAI } from "@google/genai";
import { ClothingItem, GenerationSettings } from "../types";

// Helper to resize images to reduce payload size
const resizeImage = async (base64Str: string, mimeType: string = 'image/png', maxWidth = 1024): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = `data:${mimeType};base64,${base64Str}`;
    img.onload = () => {
      let width = img.width;
      let height = img.height;
      
      // Calculate new dimensions
      if (width > maxWidth || height > maxWidth) {
        if (width > height) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxWidth) / height);
          height = maxWidth;
        }
      } else {
        // If image is small enough, return original to avoid compression artifacts if not needed
        resolve(base64Str);
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        // Use JPEG for non-transparent images to save space, PNG for clothing items that might need transparency
        const outputMimeType = mimeType; 
        const quality = outputMimeType === 'image/jpeg' ? 0.8 : undefined;
        const dataUrl = canvas.toDataURL(outputMimeType, quality);
        resolve(dataUrl.split(',')[1]);
      } else {
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      console.warn("Image resize failed, using original");
      resolve(base64Str);
    };
  });
};

const urlToBase64 = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
    }
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) {
        throw new Error(`URL returned non-image data: ${blob.type}`);
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const res = reader.result as string;
            resolve(res.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
  } catch (error) {
    // console.error(`Error loading local image ${url}:`, error); // Silenced to prevent noise for expected missing files
    throw error;
  }
};

/**
 * Generates a new image based on the model photo, selected clothing items, and advanced settings.
 */
export const generateTryOnPreview = async (
  modelId: string,
  modelImageBase64: string,
  modelMimeType: string,
  selectedItems: ClothingItem[],
  settings: GenerationSettings
): Promise<string> => {
  
  // 1. Determine API Key
  // Priority: Process Env (Dev/IDX) -> LocalStorage (Deployed/User entered)
  let apiKey = process.env.API_KEY;
  if (!apiKey || apiKey.length === 0) {
    apiKey = localStorage.getItem('gemini_api_key') || undefined;
  }

  if (!apiKey) {
    throw new Error("未找到 API Key。请点击右上角 'API Key' 按钮配置您的密钥。");
  }

  const ai = new GoogleGenAI({ apiKey: apiKey });

  // 1. Separate items into text-only and image-based (including imagePath)
  const imageItems = selectedItems.filter(item => !!item.image || !!item.imagePath);
  const textItems = selectedItems.filter(item => !item.image && !item.imagePath);

  // 2. Build descriptions
  const textDescriptions = textItems.map(item => `${item.category}: ${item.description}`).join("; ");
  
  // 3. Prepare Image Parts & Track Indices
  // We strictly track the index of each image in the "parts" array (excluding the prompt text part for now)
  // so we can refer to them explicitly in the prompt (e.g., "Image 3").
  const parts: any[] = [];
  let imageIndexCounter = 1; // Humans/AI usually count images starting from 1 in the provided sequence

  // -- P1. Model Image (Index 1) --
  const optimizedModelImage = await resizeImage(modelImageBase64, modelMimeType, 1280);
  parts.push({
    inlineData: { data: optimizedModelImage, mimeType: modelMimeType }
  });
  const modelImgIdx = imageIndexCounter++;

  // -- P2. Clothing Images --
  const clothingIndices: number[] = [];
  const clothingDescriptionsList: string[] = [];

  const optimizedClothingImages = await Promise.all(
    imageItems.map(async (item, i) => {
      let base64 = item.image;
      
      // If no base64 but path exists, load it
      if (!base64 && item.imagePath) {
          try {
              base64 = await urlToBase64(item.imagePath);
          } catch (e) {
              console.warn(`Skipping item ${item.name} due to load error.`);
              return null;
          }
      }

      if (base64) {
        const resized = await resizeImage(base64, 'image/png', 1024);
        return {
          part: { inlineData: { data: resized, mimeType: "image/png" } },
          desc: `${item.category} (${item.description})`
        };
      }
      return null;
    })
  );
  
  optimizedClothingImages.forEach(item => {
    if (item) {
      parts.push(item.part);
      const currentIdx = imageIndexCounter++;
      clothingIndices.push(currentIdx);
      clothingDescriptionsList.push(`IMAGE ${currentIdx}: ${item.desc}`);
    }
  });

  // -- P3. Pose Reference Image --
  let poseImgIdx = -1;
  if (settings.poseImage) {
    const base64 = settings.poseImage.includes(',') ? settings.poseImage.split(',')[1] : settings.poseImage;
    const resizedPose = await resizeImage(base64, 'image/png', 1024);
    parts.push({ inlineData: { data: resizedPose, mimeType: "image/png" } });
    poseImgIdx = imageIndexCounter++;
  }

  // -- P4. Background Reference Image --
  let bgImgIdx = -1;
  if (settings.backgroundImage) {
    const base64 = settings.backgroundImage.includes(',') ? settings.backgroundImage.split(',')[1] : settings.backgroundImage;
    const resizedBg = await resizeImage(base64, 'image/png', 1024);
    parts.push({ inlineData: { data: resizedBg, mimeType: "image/png" } });
    bgImgIdx = imageIndexCounter++;
  }

  // 4. Construct Precise Instructions using Indices
  
  // Tuck/Style Instruction
  let tuckInstruction = "";
  let tuckHeader = "";
  switch (settings.tuckStyle) {
    case 'tucked':
      tuckHeader = "CRITICAL STYLING: TUCKED IN";
      tuckInstruction = `
      - ACTION: The top garment MUST be completely TUCKED INTO the waistband.
      - VISUAL: Waistband MUST be visible. Hem of shirt HIDDEN.`;
      break;
    case 'untucked':
      tuckHeader = "CRITICAL STYLING: UNTUCKED";
      tuckInstruction = `
      - ACTION: The top garment MUST be worn UNTUCKED.
      - VISUAL: Hem covers waistband. Preserve original hem shape.`;
      break;
    case 'french_tuck':
      tuckHeader = "CRITICAL STYLING: FRENCH TUCK";
      tuckInstruction = `
      - ACTION: Tuck ONLY the center-front. SIDES and BACK must hang LOOSE.
      - CRITICAL: Do NOT shorten the back of the shirt. Maintain original length at the back.`;
      break;
    default:
      break;
  }

  // Pose Instruction (Using Explicit Index)
  let poseInstruction = "";
  if (poseImgIdx > -1) {
     poseInstruction = `
     *** PRIORITY 1: POSE REPLICATION ***
     - REFERENCE SOURCE: IMAGE ${poseImgIdx} in the sequence.
     - TARGET: The person in IMAGE ${modelImgIdx} (Main Model).
     - INSTRUCTION: You MUST force the Main Model to adopt the EXACT pose, gesture, head tilt, and limb positions of the person in IMAGE ${poseImgIdx}.
     - CONSTRAINT: Ignore the gender, body shape, identity, and clothing of IMAGE ${poseImgIdx}. EXTRACT SKELETON ONLY.
     - VERIFICATION: If the result does not match the pose in IMAGE ${poseImgIdx}, the task is failed.
     `;
  } else if (settings.pose !== 'original') {
     poseInstruction = `CHANGE the model's pose to: "${settings.pose}". Ensure it looks natural.`;
  } else {
     poseInstruction = "Maintain the model's EXACT original pose.";
  }

  // Background Instruction (Using Explicit Index)
  let backgroundInstruction = "";
  if (bgImgIdx > -1) {
    backgroundInstruction = `
    - BACKGROUND SOURCE: IMAGE ${bgImgIdx}.
    - INSTRUCTION: Place the Main Model into the environment shown in IMAGE ${bgImgIdx}. Match the lighting and perspective.
    - CONSTRAINT: Remove any people present in IMAGE ${bgImgIdx} before placing the Main Model.
    `;
  } else if (settings.background !== 'original') {
    backgroundInstruction = `CHANGE the background to: "${settings.background}".`;
  } else {
    backgroundInstruction = "Keep the original background EXACTLY as it is.";
  }

  const userPrompt = settings.prompt ? `Additional Request: ${settings.prompt}` : "";

  // 5. Construct the Master Prompt
  const masterPrompt = `
    You are an expert AI fashion stylist. Perform a virtual try-on task.
    
    INPUT IMAGE INDEX (Strict Order):
    - IMAGE ${modelImgIdx}: MAIN MODEL (Target Person).
    ${clothingDescriptionsList.length > 0 ? `- ${clothingDescriptionsList.join('\n    - ')}` : '- No image-based clothing provided.'}
    ${poseImgIdx > -1 ? `- IMAGE ${poseImgIdx}: POSE REFERENCE.` : ''}
    ${bgImgIdx > -1 ? `- IMAGE ${bgImgIdx}: BACKGROUND REFERENCE.` : ''}
    
    TASK OVERVIEW:
    Dress the person in IMAGE ${modelImgIdx} using the clothing items provided, while applying the requested pose and background.

    ${tuckHeader ? `>> ${tuckHeader} <<` : ''}
    ${tuckInstruction ? `${tuckInstruction}` : ''}
    
    DETAILED INSTRUCTIONS:
    1. CLOTHING:
       - Apply clothing from ${clothingIndices.length > 0 ? `IMAGES ${clothingIndices.join(', ')}` : 'the text descriptions'}.
       - Additional items: [ ${textDescriptions} ].
       - Maintain fabric texture and realistic drape.
       
    2. POSE (CRITICAL):
       ${poseInstruction}
       
    3. BACKGROUND:
       ${backgroundInstruction}

    4. IDENTITY: 
       - Preserve the face and identity of the MAIN MODEL in IMAGE ${modelImgIdx}.

    5. COMPOSITION (CRITICAL):
       - FULL BODY VISIBILITY: The output MUST show the model's FULL BODY from HEAD to TOE.
       - NO CROPPING: DO NOT crop the head, hair, feet, or shoes. 
       - FRAMING: Ensure there is a small margin of space around the model so no part of the body touches the edges of the image.

    6. OUTPUT QUALITY:
       - Generate a high-quality, photorealistic image.
       - ${userPrompt}
  `;

  // Insert prompt at the beginning
  parts.unshift({ text: masterPrompt });

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: { 
          aspectRatio: settings.aspectRatio
        }
      }
    });

    let generatedImageBase64 = "";

    if (response.candidates && response.candidates.length > 0) {
      const candidateContent = response.candidates[0].content;
      if (candidateContent && candidateContent.parts) {
          for (const part of candidateContent.parts) {
            if (part.inlineData && part.inlineData.data) {
              generatedImageBase64 = part.inlineData.data;
              break; 
            }
          }
      }
    }

    if (!generatedImageBase64) {
      const textRefusal = response.candidates?.[0]?.content?.parts?.[0]?.text;
      if (textRefusal) {
         throw new Error(`Model Refusal: ${textRefusal}`);
      }
      throw new Error("No image data returned. The model may have blocked the request.");
    }

    return `data:image/png;base64,${generatedImageBase64}`;

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (error.message && error.message.includes("Rpc failed")) {
        throw new Error("Failed to send images to AI. Please try smaller images.");
    }
    throw error;
  }
};
