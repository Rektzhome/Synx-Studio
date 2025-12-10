import React, { useState, useEffect, useRef } from 'react';
import { 
  Wand2, Info, Download, RotateCcw, Users, User, CheckCircle2, 
  AlertCircle, X, ZoomIn, ChevronDown, Zap, RefreshCw, HelpCircle, 
  Activity, Video, Shield, Image as ImageIcon, Type, Check, Camera, 
  Maximize2, Lock, Send, Settings2, Plus, Loader2, Sparkles, Layers,
  ChevronsRight, Star, Square, Triangle, Trash2, PenTool, ZoomOut,
  Palette, LayoutGrid, Grid, ChevronLeft, ChevronRight, Hash, 
  Smartphone, Tablet, Monitor, AlertTriangle, ScanLine, Frame, ArrowRightLeft,
  Scissors, Ban, Eraser
} from 'lucide-react';

// --- FONTS INJECTION & GLOBAL STYLES ---
const GlobalStyles = () => (
  <style>
    {`
      @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@100;400;700;900&family=Lexend+Mega:wght@300;500;800&family=Space+Mono:wght@400;700&display=swap');
      
      .font-archivo { font-family: 'Archivo', sans-serif; }
      .font-lexend { font-family: 'Lexend Mega', sans-serif; }
      .font-mono-space { font-family: 'Space Mono', monospace; }
      
      /* Neo Brutalism Scrollbar */
      ::-webkit-scrollbar { width: 8px; height: 8px; }
      ::-webkit-scrollbar-track { background: #fff; border: 2px solid #000; }
      ::-webkit-scrollbar-thumb { background: #FF4500; border: 2px solid #000; }
      ::-webkit-scrollbar-thumb:hover { background: #8B5CF6; }

      .neo-border { border: 3px solid #000000; }
      .neo-border-sm { border: 2px solid #000000; }
      .neo-shadow { box-shadow: 4px 4px 0px 0px #000000; }
      .neo-shadow-sm { box-shadow: 2px 2px 0px 0px #000000; }
      .neo-shadow-hover:hover { box-shadow: 2px 2px 0px 0px #000000; transform: translate(2px, 2px); }
      .neo-shadow-active:active { box-shadow: 0px 0px 0px 0px #000000; transform: translate(4px, 4px); }
      
      .pattern-dots {
        background-color: #f8f8f8;
        background-image: radial-gradient(#000 1px, transparent 1px);
        background-size: 20px 20px;
      }
      
      /* Header Grid Pattern */
      .header-pattern {
        background-color: #FF4500;
        background-image: 
            linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px);
        background-size: 20px 20px;
      }

      /* Upload Card Specifics */
      .upload-card-btn:hover {
         background-image: repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 0, transparent 50%);
         background-size: 10px 10px;
         opacity: 0.1;
      }

      /* Seamless Marquee Animation */
      @keyframes marquee-infinite {
        0% { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
      .marquee-wrapper {
        display: flex;
        overflow: hidden;
        width: 100%;
      }
      .marquee-content {
        display: flex;
        white-space: nowrap;
        animation: marquee-infinite 20s linear infinite;
        min-width: 200%;
      }
      .marquee-item {
        padding-right: 2rem;
      }
    `}
  </style>
);

// --- ENUMS & INTERFACES ---
export enum AppMode {
  SOLO = 'SOLO',
  DUO = 'DUO'
}

export enum ClothingCategory {
  TOP = 'Top/Shirt',
  BOTTOM = 'Bottom/Pants',
  OUTFIT_SET = 'One Set (Top + Bottom)',
  DRESS = 'Full Body/Dress',
  OUTERWEAR = 'Jacket/Coat',
  ACCESSORY = 'Accessory'
}

export enum FramingMode {
  HALF_BODY = 'Half Body',
  FULL_BODY = 'Full Body'
}

export enum PoseStyle {
  DEFAULT = 'Default (Asli)',
  CUSTOM = 'Custom (Teks Bebas)',
  CONFIDENT_STAND = 'Berdiri Percaya Diri',
  HANDS_IN_POCKET = 'Tangan di Saku',
  SIDE_PROFILE = 'Profil Samping',
  CASUAL_LEAN = 'Bersandar Santai',
  WALKING_STRIDE = 'Langkah Berjalan',
  MODEL_TWIST = 'Puntiran Model',
  SITTING_ELEGANT = 'Duduk Elegan',
  SQUAT_FRONT = 'Jongkok Menghadap Depan',
  SIT_FLOOR_SPREAD = 'Duduk Lantai (Kaki Melebar)',
  BACK_LOOK = 'Dari Belakang (Menoleh)'
}

export enum CameraAngle {
  DEFAULT = 'Default (Asli)',
  ZOOM_OUT = 'Zoom Out (Pinggang ke Atas)',
  CUSTOM = 'Custom (Teks Bebas)',
  EYE_LEVEL = 'Sejajar Mata',
  LOW_ANGLE = 'Sudut Rendah',
  HIGH_ANGLE = 'Sudut Tinggi',
  DUTCH_ANGLE = 'Sudut Miring',
  CLOSE_UP = 'Close Up',
  FULL_SHOT = 'Seluruh Badan'
}

export interface AppSettings {
  category: ClothingCategory | null;
  framing: FramingMode | null; 
  poseStyle: PoseStyle;
  cameraAngle: CameraAngle;
  lockFace: boolean;
  lockPose: boolean; 
  lockBackground: boolean;
  lockRatio: boolean;
  privacyMode: boolean;
  customPose: string;
  freeTextPrompt: string;
}

export interface DuoTargetConfig {
  product1Target: 'Left Person' | 'Right Person';
  product2Target: 'Left Person' | 'Right Person';
}

export interface GeneratedResult {
  imageUrls: string[]; 
  loading: boolean;
  error: string | null;
}

export interface UploadCardProps {
    label: string;
    imageSrc: string | null;
    onImageChange: (val: string | null) => void;
    subLabel?: string;
    optional?: boolean;
    onError: (msg: string) => void;
    onPreview?: (src: string) => void;
    isSmall?: boolean;
    highlight?: boolean;
}

// --- LOGIC FUNCTIONS ---
const normalizeImage = (file: File | string, framing: FramingMode | null): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image(); 
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error("Canvas failed")); return; }
      const MAX_DIMENSION = 1536; 
      let width = img.width;
      let height = img.height;
      
      if (width > height) {
        if (width > MAX_DIMENSION) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        }
      } else {
        if (height > MAX_DIMENSION) {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }
      }
      canvas.width = width;
      canvas.height = height;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.9)); 
    };
    img.onerror = () => reject(new Error("Failed to normalize image"));
    if (typeof file === 'string') { img.src = file; } else {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (e) => { img.src = e.target?.result as string; };
    }
  });
};

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

const generateTryOn = async ({
  mode, modelImage, productImages, settings, refineInstruction, onLogUpdate, signal
}: {
  mode: AppMode; modelImage: string; productImages: string[]; settings: AppSettings; refineInstruction?: string; onLogUpdate: (log: string) => void; signal: AbortSignal;
}): Promise<string[]> => { 
  onLogUpdate("STEP 1: Scanning Anatomy...");
  const processedModelImage = await normalizeImage(modelImage, settings.framing);
  const base64Model = processedModelImage.split(',')[1];
  
  const validProductStrings = productImages.filter(p => p !== null && p !== undefined && p !== "");
  const hasProductImage = validProductStrings.length > 0;
  let base64Products: string[] = [];
  
  if (hasProductImage) {
      base64Products = await Promise.all(validProductStrings.map(async (img) => {
          const norm = await normalizeImage(img, null); 
          return norm.split(',')[1];
      }));
  }

  const detectAspectRatio = (base64: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image(); 
      img.onload = () => {
        const ratio = img.width / img.height;
        if (ratio <= 0.6) resolve("9:16");      
        else if (ratio <= 0.85) resolve("3:4"); 
        else if (ratio <= 1.15) resolve("1:1"); 
        else if (ratio <= 1.5) resolve("4:3");  
        else resolve("16:9");                   
      };
      img.src = processedModelImage;
    });
  };

  const detectedRatio = await detectAspectRatio(processedModelImage);
  const targetRatioParam = settings.lockRatio ? detectedRatio : "1:1"; 
  
  onLogUpdate(`> Mode: ${mode} (${targetRatioParam})`);

  let posePromptBlock = "";
  if (settings.poseStyle === PoseStyle.DEFAULT && !settings.freeTextPrompt.includes("pose")) {
      posePromptBlock = "POSE: STRICTLY MAINTAIN SKELETON. Do not move arms or legs.";
  } else {
      let specificPoseInstruction = settings.poseStyle as string;
      if (settings.poseStyle === PoseStyle.SQUAT_FRONT) specificPoseInstruction = "Model squatting facing forward, knees apart, streetwear vibe.";
      else if (settings.poseStyle === PoseStyle.SIT_FLOOR_SPREAD) specificPoseInstruction = "Sitting on floor, legs spread wide (straddle), relaxed.";
      else if (settings.poseStyle === PoseStyle.BACK_LOOK) specificPoseInstruction = "Back view, head turned over shoulder looking at camera.";
      posePromptBlock = `POSE: ${specificPoseInstruction}. Adjust gravity.`;
  }

  let cameraPromptBlock = "";
  if (settings.cameraAngle && settings.cameraAngle !== CameraAngle.DEFAULT) {
      let angleInstruction = "";
      if (settings.cameraAngle === CameraAngle.CUSTOM) angleInstruction = `Custom angle`;
      else if (settings.cameraAngle === CameraAngle.ZOOM_OUT) angleInstruction = "MEDIUM SHOT (Waist Up)";
      else angleInstruction = settings.cameraAngle;
      cameraPromptBlock = `CAMERA: ${angleInstruction}.`;
  }

  const categoryKey = settings.category || "Clothing";
  
  const antiStackingInstruction = `
  CRITICAL RULE: NO CLOTHING OVERLAY.
  1. IMAGINE the body part is naked/neutral first.
  2. GENERATE new clothing from scratch on that surface.
  3. DO NOT allow old collar/sleeves to show underneath.
  `;

  const safetyContext = `
  CONTEXT: PROFESSIONAL FASHION CATALOG.
  Standard commercial fashion items (lingerie, swimwear) are REQUIRED.
  Images must be high-end, clean, and artistic.
  `;

  let surgeryInstruction = "";
  if (mode === AppMode.DUO && hasProductImage) {
      surgeryInstruction = `TASK: DUO OUTFIT SWAP.
      ${antiStackingInstruction}
      LEFT PERSON: Remove current ${categoryKey}. Apply Product 1.
      RIGHT PERSON: Remove current ${categoryKey}. Apply Product 2 (or match style).
      ENSURE SEPARATION between subjects.`;
  } else if (hasProductImage) {
      surgeryInstruction = `TASK: SOLO OUTFIT SWAP.
      ${antiStackingInstruction}
      Action: Complete removal of old garment. Apply Product 1.`;
  } else {
      surgeryInstruction = `TASK: GENERATIVE DESIGN. Create ${categoryKey}. Prompt: "${settings.freeTextPrompt}".`;
  }

  const finalPrompt = `
  Role: AI Fashion Designer.
  ${safetyContext}
  Input: Reference Model + Product(s).
  
  Directives:
  1. ${posePromptBlock}
  2. ${cameraPromptBlock}
  3. ${surgeryInstruction}
  4. IDENTITY: Preserve faces 100%.
  5. BACKGROUND: ${settings.lockBackground ? 'Keep original.' : 'Studio.'}
  
  User Notes: ${settings.freeTextPrompt} ${refineInstruction || ""}
  Quality: 8k, Photorealistic.
  `;

  const payloadParts = [{ text: finalPrompt }, { inlineData: { mimeType: "image/jpeg", data: base64Model } }];
  base64Products.forEach(prod => { payloadParts.push({ inlineData: { mimeType: "image/jpeg", data: prod } }); });
  const apiKey = ""; 

  const generateRobustImage = async (imgIndex: number) => {
      const TOTAL_PROCESSES = 3;
      const RETRIES_PER_PROCESS = 3;

      for (let process = 1; process <= TOTAL_PROCESSES; process++) {
          for (let attempt = 1; attempt <= RETRIES_PER_PROCESS; attempt++) {
              if (signal.aborted) throw new Error("Cancelled by user");
              
              try {
                  onLogUpdate(`Img ${imgIndex + 1}: Phase ${process} - Try ${attempt}/3...`);
                  
                  const noise = (imgIndex * 0.1) + (process * 0.05) + (attempt * 0.02);
                  const currentPayload = JSON.parse(JSON.stringify(payloadParts));
                  currentPayload[0].text += `\n[ATTEMPT_ID: ${process}-${attempt}] Ensure compliance and high quality.`;

                  const response = await fetch(
                      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${apiKey}`,
                      {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                              contents: [{ parts: currentPayload }],
                              generationConfig: {
                                  responseModalities: ["IMAGE"],
                                  aspectRatio: targetRatioParam, 
                                  temperature: 0.55 + noise, 
                                  candidateCount: 1
                              },
                              safetySettings: [
                                  { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
                                  { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
                                  { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
                                  { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" }
                              ]
                          }),
                          signal // Pass abort signal here
                      }
                  );

                  if (!response.ok) throw new Error(`API ${response.status}`);
                  const data = await response.json();
                  
                  if (data.promptFeedback?.blockReason) {
                      throw new Error(`Blocked: ${data.promptFeedback.blockReason}`);
                  }

                  const base64Image = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || data.candidates?.[0]?.content?.parts?.[0]?.text;
                  
                  if (base64Image) {
                      return base64Image.startsWith('http') ? base64Image : (base64Image.includes('data:image') ? base64Image : `data:image/png;base64,${base64Image}`);
                  }
                  
                  throw new Error("No image data");

              } catch (e: any) {
                  if (e.name === 'AbortError') throw e;
                  console.warn(`Img ${imgIndex} failed P${process}-A${attempt}`, e);
                  await wait(800 * attempt); 
              }
          }
          await wait(1500);
      }
      return null; 
  };

  const TARGET_VARIATIONS = 5; 
  onLogUpdate("STEP 3: Engaging Deep Retry Protocol (9 Lives)...");
  
  const promises = Array.from({ length: TARGET_VARIATIONS }, (_, i) => generateRobustImage(i));
  const results = await Promise.all(promises);
  
  const validResults = results.filter(r => r !== null) as string[];
  if (validResults.length === 0) throw new Error("Gagal generate setelah 9x percobaan.");
  return validResults;
};

// --- NEO BRUTALISM UI COMPONENTS (V2) ---

const UploadCard: React.FC<UploadCardProps> = ({ 
  label, imageSrc, onImageChange, subLabel, onError, onPreview, optional, isSmall, highlight 
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 20 * 1024 * 1024) { onError("Max file size 20MB."); return; }
      try {
        const base64 = await normalizeImage(file, null); 
        onImageChange(base64);
      } catch (err) { onError("Error processing image."); }
    }
  };

  return (
    <div className="w-full group flex flex-col relative">
      <div className="absolute -top-2 left-0 z-10 w-full flex justify-between px-1">
        <label className={`font-black text-white tracking-widest px-1 py-0.5 neo-border-sm font-lexend uppercase shadow-[1px_1px_0px_white] ${isSmall ? 'text-[8px]' : 'text-[10px]'} ${highlight ? 'bg-[#8B5CF6]' : 'bg-black'}`}>
            {label} {optional ? "*" : ""}
        </label>
        {imageSrc && (
            <button onClick={(e) => { e.stopPropagation(); onImageChange(null); }} 
                className="bg-red-500 text-white p-0.5 neo-border-sm hover:scale-110 transition-transform shadow-[1px_1px_0px_black]">
                <Trash2 size={10} />
            </button>
        )}
      </div>
      
      <div 
        onClick={() => !imageSrc && inputRef.current?.click()}
        className={`
          relative w-full transition-all duration-200 overflow-hidden neo-border bg-white mt-2
          ${imageSrc 
            ? isSmall ? 'h-24 md:h-28 p-1' : 'h-auto min-h-[160px] p-2'
            : isSmall ? 'h-24 md:h-28 hover:bg-orange-50 cursor-pointer flex flex-col items-center justify-center' : 'h-40 md:h-48 hover:bg-orange-50 cursor-pointer flex flex-col items-center justify-center' 
          }
        `}
      >
        <input type="file" ref={inputRef} className="hidden" accept="image/*" onChange={handleFileChange} />

        {imageSrc ? (
          <div className="relative w-full h-full flex items-center justify-center bg-gray-50 border border-black pattern-dots">
            <img 
                src={imageSrc} 
                alt="Uploaded" 
                onClick={(e) => {e.stopPropagation(); onPreview?.(imageSrc)}} 
                className="w-full h-full object-contain cursor-zoom-in" 
            />
            <div className="absolute bottom-1 right-1">
                <button onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }} 
                    className="p-1 bg-[#8B5CF6] text-white neo-border-sm hover:scale-105 transition-all">
                    <RefreshCw className="w-3 h-3" />
                </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-2 w-full upload-card-btn h-full">
             <div className={`${isSmall ? 'w-6 h-6' : 'w-10 h-10'} bg-[#FF4500] neo-border flex items-center justify-center mb-1 neo-shadow group-hover:rotate-12 transition-transform`}>
                <Plus className={`${isSmall ? 'w-4 h-4' : 'w-6 h-6'} text-white`} strokeWidth={4} />
             </div>
             <span className={`${isSmall ? 'text-[8px]' : 'text-[10px]'} font-bold text-black uppercase font-archivo`}>
                 UPLOAD
             </span>
          </div>
        )}
      </div>
    </div>
  );
};

const ModernDropdown = ({ label, value, options, onChange, icon: Icon, disabled }: any) => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const clickOut = (e: any) => { if (ref.current && !ref.current.contains(e.target)) setIsOpen(false); };
        document.addEventListener('mousedown', clickOut);
        return () => document.removeEventListener('mousedown', clickOut);
    }, []);

    return (
        <div className={`relative ${isOpen ? 'z-[60]' : 'z-10'}`} ref={ref}>
            <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-bold text-black uppercase flex items-center gap-2 bg-[#CCFF00] neo-border-sm px-2 py-0.5 w-fit font-mono-space">
                    <Icon className="w-3 h-3 text-black" /> {label}
                </label>
            </div>
            <button
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`w-full px-3 py-3 bg-white text-left flex items-center justify-between neo-border active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-100' : 'neo-shadow-sm'}`}
            >
                <span className="text-xs font-bold text-black truncate pr-2 font-archivo">{value}</span>
                <ChevronDown className={`w-4 h-4 text-black border-l-2 border-black pl-1 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} strokeWidth={3} />
            </button>

            {isOpen && !disabled && (
                <div className="absolute top-full mt-1 w-full bg-white neo-border neo-shadow-lg z-50 max-h-[250px] overflow-y-auto">
                    {options.map((opt: string) => (
                        <button
                            key={opt}
                            onClick={() => { onChange(opt); setIsOpen(false); }}
                            className={`w-full text-left px-3 py-3 text-xs font-bold border-b-2 border-black last:border-b-0 flex items-center justify-between transition-colors font-archivo ${
                                opt === value ? 'bg-[#FF4500] text-white' : 'text-black hover:bg-[#CCFF00]'
                            }`}
                        >
                            {opt}
                            {opt === value && <Check className="w-3 h-3 text-white" strokeWidth={4} />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const SettingsPanel: React.FC<{ settings: AppSettings; setSettings: React.Dispatch<React.SetStateAction<AppSettings>> }> = ({ settings, setSettings }) => {
  const update = (k: keyof AppSettings, v: any) => setSettings(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-5">
      {/* Category Pills */}
      <div>
        <label className="text-[10px] font-bold uppercase mb-2 block font-mono-space">Category</label>
        <div className="flex flex-wrap gap-2">
            {Object.values(ClothingCategory).map((cat) => (
                <button key={cat} onClick={() => update('category', cat)} 
                  className={`px-3 py-1.5 text-[10px] md:text-xs font-black uppercase neo-border-sm transition-all ${settings.category === cat ? 'bg-black text-white shadow-[2px_2px_0px_#8B5CF6] -translate-y-0.5' : 'bg-white hover:bg-gray-100'}`}>
                    {cat.split('/')[0]}
                </button>
            ))}
        </div>
      </div>
      
      {/* Framing Toggle */}
      <div className="relative border-t-2 border-gray-200 pt-3">
         <label className="text-[10px] font-bold uppercase mb-2 flex items-center gap-2 font-mono-space">
             <Frame size={14}/> Shot Type / Framing
         </label>
         <div className="grid grid-cols-2 gap-3">
            {Object.values(FramingMode).map(m => (
                <button 
                    key={m} 
                    onClick={() => update('framing', m)} 
                    className={`
                        flex flex-col items-center justify-center py-4 border-2 transition-all duration-200 font-lexend uppercase text-xs font-black
                        ${settings.framing === m 
                            ? 'border-black bg-[#FF4500] text-white shadow-[4px_4px_0px_#000] -translate-y-1' 
                            : 'border-gray-300 bg-white text-gray-400 hover:border-black hover:text-black hover:bg-gray-50'
                        }
                    `}
                >
                    <ScanLine size={20} className="mb-2" />
                    {m}
                </button>
            ))}
         </div>
      </div>

      {/* Dropdowns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ModernDropdown label="Pose" icon={Activity} value={settings.poseStyle} options={Object.values(PoseStyle)} onChange={(v: any) => update('poseStyle', v)} />
        <ModernDropdown label="Camera" icon={Video} value={settings.cameraAngle} options={Object.values(CameraAngle)} onChange={(v: any) => update('cameraAngle', v)} />
      </div>

      {/* Smart Locks Grid */}
      <div className="bg-white neo-border p-3 relative mt-4 neo-shadow-sm">
         <div className="absolute -top-3 left-3 bg-[#FF4500] px-2 py-0.5 text-white text-[10px] font-black uppercase neo-border-sm font-lexend">Smart Locks</div>
         
         <div className="grid grid-cols-2 gap-3 mt-2">
            {[
                {k: 'lockRatio', l: 'Keep Ratio', icon: Maximize2},
                {k: 'lockFace', l: 'Keep Face', icon: User},
                {k: 'lockBackground', l: 'Keep BG', icon: ImageIcon}, 
                {k: 'lockPose', l: 'Keep Pose', icon: Activity}
            ].map((item: any) => (
                <div key={item.k} onClick={() => update(item.k as keyof AppSettings, !settings[item.k as keyof AppSettings])} 
                    className={`flex items-center justify-between p-2 cursor-pointer group border-2 border-black transition-all ${settings[item.k as keyof AppSettings] ? 'bg-[#CCFF00]' : 'bg-white grayscale opacity-70'}`}>
                    <div className="flex items-center gap-2">
                        <item.icon size={14} className="text-black" />
                        <span className="text-[10px] font-bold uppercase text-black font-archivo">{item.l}</span>
                    </div>
                    <div className={`w-3 h-3 border-2 border-black ${settings[item.k as keyof AppSettings] ? 'bg-black' : 'bg-white'}`} />
                </div>
            ))}
         </div>
      </div>

      {/* Text Prompt with DELETE BUTTON */}
      <div className="space-y-1 mt-2">
         <label className="text-[10px] font-black text-black bg-[#CCFF00] inline-flex items-center gap-2 px-2 py-0.5 uppercase neo-border-sm font-mono-space">Custom Instruction</label>
         <div className="relative group">
             <textarea 
                 value={settings.freeTextPrompt}
                 onChange={(e) => update('freeTextPrompt', e.target.value)}
                 placeholder="Describe specific details (e.g. 'Red silk texture', 'Cyberpunk style')..."
                 className="w-full bg-white neo-border p-3 text-xs text-black font-archivo font-bold focus:bg-gray-50 outline-none transition-all min-h-[80px] resize-none neo-shadow-sm placeholder:text-gray-400 pr-8"
             />
             {settings.freeTextPrompt && (
                 <button 
                    onClick={() => update('freeTextPrompt', '')}
                    className="absolute right-2 top-2 p-1.5 bg-black text-white hover:bg-red-500 transition-colors neo-border-sm shadow-[2px_2px_0px_white] z-10"
                    title="Clear Text"
                 >
                     <Trash2 size={12} />
                 </button>
             )}
         </div>
      </div>
    </div>
  );
};

const SwipeButton = ({ onConfirm, isLoading, disabled, resetTrigger }: any) => {
  const [dragWidth, setDragWidth] = useState(0);
  const [progress, setProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const confirmed = useRef(false);

  useEffect(() => { if (resetTrigger > 0 && !isLoading) { setDragWidth(0); confirmed.current = false; setProgress(0); } }, [resetTrigger, isLoading]);
  useEffect(() => {
    let interval: any;
    if (isLoading) {
        setDragWidth(0); confirmed.current = false; setProgress(0);
        interval = setInterval(() => setProgress(p => (p >= 99 ? 99 : p + (p < 50 ? 2 : 0.5))), 100);
    } else setProgress(0);
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleStart = () => { if (!isLoading && !disabled && !confirmed.current) isDragging.current = true; };
  const handleMove = (clientX: number) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const max = rect.width - 60; 
    const delta = Math.max(0, Math.min(max, clientX - rect.left - 30));
    setDragWidth(delta);
    if (delta >= max - 10) { isDragging.current = false; confirmed.current = true; setDragWidth(rect.width); onConfirm(); }
  };
  const handleEnd = () => { isDragging.current = false; if (!confirmed.current) setDragWidth(0); };

  return (
    <div 
        className={`relative w-full h-16 bg-white neo-border select-none touch-none neo-shadow mt-6 overflow-hidden ${disabled ? 'cursor-not-allowed opacity-80' : 'cursor-grab'}`}
        ref={containerRef}
        onMouseMove={(e) => handleMove(e.clientX)} onMouseUp={handleEnd} onMouseLeave={handleEnd} onMouseDown={handleStart}
        onTouchMove={(e) => handleMove(e.touches[0].clientX)} onTouchEnd={handleEnd} onTouchStart={handleStart}
    >
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000), linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }} />
        
        {/* Progress Bar */}
        <div className={`absolute inset-y-0 left-0 bg-[#CCFF00] border-r-4 border-black transition-all duration-300 ${isLoading ? 'opacity-100' : 'opacity-0'}`} style={{ width: isLoading ? `${progress}%` : '0%' }} />
        
        {/* Drag Fill */}
        {!isLoading && <div className="absolute top-0 left-0 h-full bg-[#FF4500] border-r-4 border-black transition-all duration-75 ease-linear" style={{ width: `${dragWidth + 60}px` }} />}
        
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
            {isLoading ? (
                <div className="flex items-center gap-2 text-black font-black uppercase text-sm bg-white px-3 py-1 neo-border font-lexend">
                    <Loader2 className="w-4 h-4 animate-spin" /> {Math.floor(progress)}%
                </div>
            ) : (
                <span className={`text-xl font-black tracking-widest uppercase transition-opacity duration-300 text-black ml-8 font-lexend ${dragWidth > 50 ? 'opacity-0' : 'opacity-100'}`}>
                    SWIPE TO GEN
                </span>
            )}
        </div>

        <div 
            className={`absolute top-0 bottom-0 w-16 bg-black flex items-center justify-center z-20 transition-all duration-200 
            ${isLoading ? 'opacity-0 scale-0' : 'opacity-100 scale-100 left-0 border-r-4 border-white'}`}
            style={{ transform: isLoading ? 'none' : `translateX(${confirmed.current ? (containerRef.current?.offsetWidth || 300) - 60 : dragWidth}px)` }}
        >
            <ChevronsRight className={`w-8 h-8 text-[#CCFF00] ${isDragging.current ? 'scale-125' : 'scale-100'} transition-transform`} strokeWidth={3} />
        </div>
    </div>
  );
};

// --- SET DEFAULT SETTINGS TO ALL LOCKED ---
const DEFAULT_SETTINGS: AppSettings = { 
    category: null, 
    framing: null, 
    poseStyle: PoseStyle.DEFAULT, 
    cameraAngle: CameraAngle.DEFAULT, 
    lockFace: true, 
    lockPose: true, 
    lockBackground: true, 
    lockRatio: true, 
    privacyMode: false, 
    customPose: 'Default', 
    freeTextPrompt: '' 
};

// --- HEADER (Updated Marquee with Space) ---
const Header = () => (
    <>
        <header className="sticky top-0 z-50 header-pattern border-b-4 border-black px-4 py-3 flex items-center justify-between shadow-md relative">
            <div className="flex items-center gap-3">
                <div className="bg-[#CCFF00] text-black px-3 py-1 neo-border-sm shadow-[3px_3px_0px_#000]">
                    <h1 className="text-xs md:text-sm font-black tracking-widest font-mono-space uppercase">
                        SYNX STUDIO
                    </h1>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-2 bg-white px-2 py-1 border-2 border-black text-[10px] font-bold font-mono-space shadow-[2px_2px_0px_black]">
                    <span className="w-2 h-2 bg-[#CCFF00] border border-black rounded-full animate-pulse"/> ONLINE
                </div>
            </div>
        </header>
        
        {/* SEAMLESS MARQUEE BANNER WITH TOP MARGIN (mt-1) */}
        <div className="bg-[#CCFF00] border-b-4 border-black py-2 overflow-hidden relative z-40 mt-1">
            <div className="marquee-wrapper">
                <div className="marquee-content">
                    {/* Repeated text for seamless loop */}
                    <span className="marquee-item font-mono-space font-bold text-xs md:text-sm text-black uppercase tracking-wider">
                        LICENSE SYNX STUDIO RP. 60.000 ( HAK JUAL KEMBALI ) ++++ 
                    </span>
                    <span className="marquee-item font-mono-space font-bold text-xs md:text-sm text-black uppercase tracking-wider">
                        LICENSE SYNX STUDIO RP. 60.000 ( HAK JUAL KEMBALI ) ++++ 
                    </span>
                    <span className="marquee-item font-mono-space font-bold text-xs md:text-sm text-black uppercase tracking-wider">
                        LICENSE SYNX STUDIO RP. 60.000 ( HAK JUAL KEMBALI ) ++++ 
                    </span>
                    <span className="marquee-item font-mono-space font-bold text-xs md:text-sm text-black uppercase tracking-wider">
                        LICENSE SYNX STUDIO RP. 60.000 ( HAK JUAL KEMBALI ) ++++ 
                    </span>
                    <span className="marquee-item font-mono-space font-bold text-xs md:text-sm text-black uppercase tracking-wider">
                        LICENSE SYNX STUDIO RP. 60.000 ( HAK JUAL KEMBALI ) ++++ 
                    </span>
                    <span className="marquee-item font-mono-space font-bold text-xs md:text-sm text-black uppercase tracking-wider">
                        LICENSE SYNX STUDIO RP. 60.000 ( HAK JUAL KEMBALI ) ++++ 
                    </span>
                </div>
            </div>
        </div>
    </>
);

export default function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.SOLO);
  const [toast, setToast] = useState<{ msg: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [swipeReset, setSwipeReset] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  
  // ABORT CONTROLLER REF
  const abortControllerRef = useRef<AbortController | null>(null);
  
  const [refineText, setRefineText] = useState("");
  const [modelImage, setModelImage] = useState<string | null>(null);
  const [productImage1, setProductImage1] = useState<string | null>(null);
  const [productImage2, setProductImage2] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [loadingStatus, setLoadingStatus] = useState<string>("Ready to create...");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [duoConfig, setDuoConfig] = useState<DuoTargetConfig>({ product1Target: 'Left Person', product2Target: 'Right Person' });
  const [result, setResult] = useState<GeneratedResult>({ imageUrls: [], loading: false, error: null });

  // --- AUTO SCROLL EFFECT ---
  useEffect(() => {
    if ((result.loading || result.imageUrls.length > 0)) {
        setTimeout(() => {
            resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }
  }, [result.loading, result.imageUrls]);

  const showToast = (msg: string, type: 'success' | 'error' | 'info') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };
  const executeReset = () => { setModelImage(null); setProductImage1(null); setProductImage2(null); setSettings(DEFAULT_SETTINGS); setResult({ imageUrls: [], loading: false, error: null }); setRefineText(""); setMode(AppMode.SOLO); setIsResetModalOpen(false); showToast("Canvas Cleared", "success"); };
  const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

  // --- CANCEL HANDLER ---
  const handleCancel = () => {
      if (abortControllerRef.current) {
          abortControllerRef.current.abort();
          abortControllerRef.current = null;
          setResult(prev => ({ ...prev, loading: false }));
          setLoadingStatus("Stopped by user");
          showToast("Process Cancelled", "info");
      }
  };

  const handleGenerate = async (isRefine = false) => {
    if (!modelImage) { showToast("Missing Model Image!", "error"); setSwipeReset(Date.now()); return; }
    if (!settings.framing) { showToast("Select Framing first!", "error"); setSwipeReset(Date.now()); return; }
    if (!settings.category) { showToast("Select Category!", "error"); setSwipeReset(Date.now()); return; }
    
    const hasProductImage = productImage1;
    const hasTextPrompt = settings.freeTextPrompt && settings.freeTextPrompt.length > 2;
    if (!hasProductImage && !hasTextPrompt) { showToast("Upload Product OR add Prompt!", "error"); setSwipeReset(Date.now()); return; }

    // Init AbortController
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setResult({ imageUrls: isRefine ? result.imageUrls : [], loading: true, error: null });
    setLoadingStatus(isRefine ? "Refining Details..." : "Scanning Anatomy...");
    
    try {
        // Collect available images
        const productList = [];
        if (productImage1) productList.push(productImage1);
        if (productImage2) productList.push(productImage2);

        const generatedImages = await generateTryOn({
          mode, modelImage, productImages: productList, settings,
          refineInstruction: isRefine ? refineText : undefined, onLogUpdate: setLoadingStatus,
          signal: controller.signal // PASS SIGNAL
        });
        
        // If successful and not aborted
        if (!controller.signal.aborted) {
            setResult({ imageUrls: generatedImages, loading: false, error: null });
            setSelectedImageIndex(0);
            if(isRefine) setRefineText(""); 
            showToast(`Generation Complete! (${generatedImages.length} img)`, "success");
        }
    } catch (err: any) {
        if (err.name === 'AbortError') {
            console.log('Generation aborted');
        } else {
            setResult({ imageUrls: [], loading: false, error: "Failed to generate." }); 
            showToast("Generation Failed. Try Again.", "error");
        }
    } finally {
        abortControllerRef.current = null;
    }
  };

  const currentViewImage = result.imageUrls[selectedImageIndex] || null;

  return (
    <div className="min-h-screen font-archivo text-black overflow-x-hidden flex flex-col pattern-dots bg-gray-50">
      <GlobalStyles />
      <Header />

      {/* Loading Modal with CANCEL Button */}
      {result.loading && (
        <div className="fixed inset-0 z-[9999] bg-[#8B5CF6]/90 flex items-center justify-center p-4">
           <div className="bg-white border-4 border-black p-6 neo-shadow-lg text-center max-w-xs w-full rotate-2 relative">
               <div className="w-16 h-16 bg-[#FF4500] border-2 border-black mx-auto mb-4 animate-spin flex items-center justify-center">
                   <Sparkles className="text-white" />
               </div>
               <h2 className="text-2xl font-black uppercase font-lexend mb-2 italic">Working</h2>
               <div className="w-full bg-gray-200 h-2 border border-black mb-3 overflow-hidden">
                   <div className="h-full bg-[#CCFF00] animate-pulse w-full"></div>
               </div>
               <p className="text-xs font-bold font-mono-space">{loadingStatus}</p>
               <p className="text-[10px] mt-2 font-mono-space text-gray-500 max-w-[200px] mx-auto leading-tight mb-4">
                   Synx Studio dapat membuat kesalahan, jadi periksa kembali hasil generatenya
               </p>
               
               {/* CANCEL BUTTON */}
               <button 
                onClick={handleCancel}
                className="w-full bg-red-600 text-white font-black uppercase py-2 neo-border-sm hover:bg-red-700 transition-colors shadow-[2px_2px_0px_black] active:translate-y-1 active:shadow-none"
               >
                   STOP / CANCEL
               </button>
           </div>
        </div>
      )}
      
      {/* Fullscreen Preview */}
      {previewImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4" onClick={() => setPreviewImage(null)}>
           <div className="relative w-full h-full flex items-center justify-center">
               <button onClick={() => setPreviewImage(null)} className="absolute top-4 right-4 bg-red-500 text-white border-2 border-black p-2 hover:scale-110 transition-transform z-50"><X size={24} /></button>
               <img src={previewImage} className="max-w-full max-h-full object-contain" />
           </div>
        </div>
      )}

      {/* Reset Modal */}
      {isResetModalOpen && (
          <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-6">
              <div className="bg-white border-4 border-black neo-shadow-lg p-6 max-w-sm w-full text-center">
                  <h3 className="text-3xl font-black mb-4 font-lexend uppercase text-[#FF4500]">Reset?</h3>
                  <div className="flex gap-4 mt-6">
                      <button onClick={() => setIsResetModalOpen(false)} className="flex-1 py-3 font-bold bg-white border-2 border-black hover:bg-gray-100 font-archivo">NO</button>
                      <button onClick={executeReset} className="flex-1 py-3 bg-black text-white font-bold border-2 border-black hover:bg-gray-800 font-archivo">YES, RESET</button>
                  </div>
              </div>
          </div>
      )}
      
      {/* Toast Notification */}
      {toast && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] w-[85%] max-w-sm text-center">
              <div className={`px-4 py-3 border-4 border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] text-xs font-black flex items-center justify-center gap-2 uppercase font-lexend ${toast.type === 'success' ? 'bg-[#CCFF00]' : toast.type === 'info' ? 'bg-[#00E5FF]' : 'bg-[#FF4500] text-white'}`}>
                  {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <span>{toast.msg}</span>
              </div>
          </div>
      )}

      <main className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-6 relative pb-12 w-full mt-6">
          
          {/* --- LEFT COLUMN: INPUTS --- */}
          <div className="lg:col-span-5 space-y-6">
              
              {/* Mode Toggle */}
              <div className="flex bg-white neo-border p-1 gap-1">
                  {Object.values(AppMode).map(m => (
                      <button key={m} onClick={() => { setMode(m); if(m===AppMode.DUO) setSettings(p=>({...p, lockFace: true})) }} 
                        className={`flex-1 py-3 px-2 text-xs font-black uppercase transition-all flex items-center justify-center gap-2 font-lexend
                        ${mode === m ? 'bg-black text-[#CCFF00] shadow-[2px_2px_0px_#8B5CF6] translate-x-[1px] translate-y-[1px]' : 'bg-transparent text-gray-400 hover:text-black'}`}>
                          {m === AppMode.SOLO ? <User size={16} /> : <Users size={16} />} {m}
                      </button>
                  ))}
              </div>

              {/* Assets Grid (UPDATED LAYOUT FOR DUO) */}
              <div className="bg-white neo-border p-4 relative neo-shadow">
                  <div className="absolute top-0 right-0 p-1 bg-[#FF4500] text-white text-[10px] font-bold uppercase border-l-2 border-b-2 border-black font-mono-space px-3">Studio Assets</div>
                  
                  {/* Model on Top (Full Width), Products Below (Side by Side) */}
                  <div className="grid grid-cols-2 gap-4 mt-2">
                      <div className="col-span-2">
                          <UploadCard label={mode === AppMode.DUO ? "Model Duo (Couple)" : "Model Reference"} imageSrc={modelImage} onImageChange={setModelImage} onError={(m) => showToast(m, 'error')} onPreview={setPreviewImage} />
                      </div>
                      <div className="col-span-1">
                          <UploadCard 
                            label={mode === AppMode.DUO ? "Product (Left Person)" : "Product A"} 
                            imageSrc={productImage1} onImageChange={setProductImage1} onError={(m) => showToast(m, 'error')} onPreview={setPreviewImage} 
                            optional={mode !== AppMode.DUO && !productImage1} isSmall={true} highlight={mode === AppMode.DUO}
                          />
                      </div>
                      <div className="col-span-1">
                          <UploadCard 
                            label={mode === AppMode.DUO ? "Product (Right Person)" : "Product B"} 
                            imageSrc={productImage2} onImageChange={setProductImage2} optional={true} onError={(m) => showToast(m, 'error')} onPreview={setPreviewImage} 
                            isSmall={true} highlight={mode === AppMode.DUO}
                          />
                      </div>
                  </div>
              </div>

              {/* Config Panel */}
              <div className="bg-[#f0f0f0] neo-border p-4 relative neo-shadow-sm group hover:bg-white transition-colors">
                  <SettingsPanel settings={settings} setSettings={setSettings} />
              </div>

              {/* Trigger */}
              <div className="pb-8 lg:pb-0">
                  <SwipeButton onConfirm={() => handleGenerate(false)} isLoading={result.loading} disabled={result.loading} resetTrigger={swipeReset} />
                  
                  {/* RESET BUTTON */}
                  <button onClick={() => setIsResetModalOpen(true)} className="w-full mt-4 py-3 font-black text-xs uppercase bg-[#CCFF00] border-2 border-black neo-shadow hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all flex items-center justify-center gap-2 font-lexend">
                      <RotateCcw size={16} /> Reset Canvas
                  </button>
              </div>
          </div>

          {/* --- RIGHT COLUMN: RESULTS (CONDITIONALLY RENDERED) --- */}
          {(result.loading || result.imageUrls.length > 0) && (
              <div className="lg:col-span-7 lg:sticky lg:top-24 h-fit" ref={resultRef} id="results-anchor">
                  <div className="bg-white neo-border p-2 relative min-h-[500px] flex flex-col neo-shadow-lg overflow-hidden animate-in fade-in zoom-in duration-300">
                      
                      {/* Header Result */}
                      <div className="flex justify-between items-center mb-2 px-2 pt-2">
                          <div className="flex gap-2">
                             <div className="w-3 h-3 rounded-full bg-red-500 border border-black" />
                             <div className="w-3 h-3 rounded-full bg-yellow-500 border border-black" />
                             <div className="w-3 h-3 rounded-full bg-green-500 border border-black" />
                          </div>
                          <div className="text-[10px] font-mono-space font-bold uppercase text-gray-400">Output Canvas</div>
                      </div>

                      {result.loading ? (
                          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50 border-2 border-dashed border-gray-300 m-2">
                              <Loader2 className="w-12 h-12 text-[#FF4500] animate-spin mb-4" />
                              <h3 className="text-xl font-black font-lexend uppercase opacity-50">Rendering...</h3>
                              <p className="text-[10px] mt-2 font-mono-space text-gray-400 text-center max-w-xs">
                                  Synx Studio dapat membuat kesalahan, jadi periksa kembali hasil generatenya
                              </p>
                          </div>
                      ) : currentViewImage ? (
                          <div className="flex-1 flex flex-col">
                               {/* Main Image Container */}
                               <div className="relative w-full bg-[#f8f8f8] border-2 border-black flex items-center justify-center p-4 min-h-[400px]">
                                   <img 
                                       src={currentViewImage} 
                                       className="w-full h-auto max-h-[70vh] object-contain shadow-lg" 
                                       onClick={() => setPreviewImage(currentViewImage)}
                                   />
                                   
                                   {/* Image Navigation Overlays */}
                                   {result.imageUrls.length > 1 && (
                                       <>
                                           <button onClick={e => {e.stopPropagation(); if(selectedImageIndex > 0) setSelectedImageIndex(s => s-1)}} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white border-2 border-black p-2 hover:bg-[#CCFF00] shadow-md"><ChevronLeft size={24}/></button>
                                           <button onClick={e => {e.stopPropagation(); if(selectedImageIndex < result.imageUrls.length-1) setSelectedImageIndex(s => s+1)}} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white border-2 border-black p-2 hover:bg-[#CCFF00] shadow-md"><ChevronRight size={24}/></button>
                                       </>
                                   )}

                                   <div className="absolute bottom-4 right-4 bg-black text-[#CCFF00] px-3 py-1 text-xs font-black uppercase neo-border-sm font-mono-space">
                                       IMG {selectedImageIndex + 1} / {result.imageUrls.length}
                                   </div>
                               </div>

                               {/* MISSING IMAGES WARNING */}
                               {result.imageUrls.length < 5 && result.imageUrls.length > 0 && (
                                   <div className="m-4 p-3 bg-yellow-50 border-2 border-black flex items-start gap-3">
                                       <AlertTriangle className="w-5 h-5 text-orange-600 shrink-0" />
                                       <div className="text-[10px] md:text-xs font-mono-space">
                                           <p className="font-bold uppercase text-orange-600 mb-1">Partial Generation Result</p>
                                           <p>
                                               Only {result.imageUrls.length} out of 5 variations displayed. 
                                               Others were filtered by the API due to safety/content policies or response timeouts.
                                           </p>
                                       </div>
                                   </div>
                               )}

                               {/* Toolbar */}
                               <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                   {/* Refine Input */}
                                   <div className="bg-white neo-border-sm p-1 flex items-center gap-1">
                                       <input 
                                            value={refineText} onChange={(e) => setRefineText(e.target.value)} 
                                            placeholder="Fix: 'Remove sleeves'..." 
                                            className="flex-1 bg-transparent px-2 text-xs font-bold outline-none font-mono-space"
                                            onKeyDown={(e) => e.key === 'Enter' && refineText && handleGenerate(true)}
                                       />
                                       <button onClick={() => handleGenerate(true)} disabled={!refineText} className="bg-black text-white p-2 hover:bg-[#FF4500] transition-colors"><Send size={14} /></button>
                                   </div>

                                   <div className="flex gap-2">
                                       <button onClick={() => handleGenerate(false)} className="flex-1 py-2 font-black text-xs uppercase bg-white border-2 border-black hover:bg-gray-100 flex items-center justify-center gap-2 font-lexend">
                                           <RotateCcw size={14} /> Re-Roll
                                       </button>
                                       <button onClick={() => {const l = document.createElement('a'); l.href=currentViewImage; l.download=`synx-${Date.now()}.png`; l.click()}} className="flex-1 py-2 font-black text-xs uppercase bg-[#CCFF00] border-2 border-black shadow-[2px_2px_0px_black] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all flex items-center justify-center gap-2 font-lexend">
                                           <Download size={14} /> Save
                                       </button>
                                   </div>
                               </div>
                               
                               {/* Thumbnails - Handles 5 images gracefully */}
                               {result.imageUrls.length > 1 && (
                                   <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                                       {result.imageUrls.map((img, idx) => (
                                           <div key={idx} onClick={() => setSelectedImageIndex(idx)}
                                                className={`w-16 h-16 border-2 flex-shrink-0 cursor-pointer ${selectedImageIndex === idx ? 'border-[#FF4500] opacity-100' : 'border-gray-300 opacity-60'}`}>
                                                <img src={img} className="w-full h-full object-cover" />
                                           </div>
                                       ))}
                                   </div>
                               )}
                          </div>
                      ) : null }
                  </div>
              </div>
          )}
      </main>
    </div>
  );
}
