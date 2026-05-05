// Domain types for Westwood Archive Studio.
// Everything is plain JSON-serializable so it persists cleanly to localStorage.

export type ID = string;

export type PieceCategory =
  | "jewelry"
  | "top"
  | "skirt"
  | "dress"
  | "bag"
  | "shoes"
  | "accessory"
  | "other";

export type PieceStatus = "owned" | "sold" | "needs repair" | "wishlist";

export type RegretLevel = "none" | "small regret" | "medium regret" | "big regret";

export type Recommendation = "yes" | "no" | "maybe";

export type BoughtFrom =
  | "official site"
  | "secondhand"
  | "sale"
  | "gift"
  | "other";

export type WearFrequency =
  | "never"
  | "rarely"
  | "occasionally"
  | "often"
  | "constantly";

export type ProductionStatus =
  | "not started"
  | "drafting"
  | "needs research"
  | "ready to record"
  | "recorded"
  | "edited";

export type SimpleStatus = "todo" | "in progress" | "done";

export interface Piece {
  id: ID;
  name: string;
  category: PieceCategory;
  purchaseOrder: number;
  purchaseDate: string; // free text, e.g. "2022" or "circa 2018"
  retailPrice: number | null;
  pricePaid: number | null;
  boughtFrom: BoughtFrom;
  material: string;
  condition: string;
  status: PieceStatus;
  wearFrequency: WearFrequency;
  sentimentalValue: number; // 1-10
  practicalRating: number; // 1-10
  qualityRating: number; // 1-10
  regretLevel: RegretLevel;
  wouldRecommend: Recommendation;
  wouldBuyAgain: Recommendation;
  stylingNotes: string;
  personalStory: string;
  historicalConnection: string;
  nanaConnection: string;
  runwayReferences: string;
  fitNotes: string;
  neededFootage: string;
  filmedFootage: string;
  voiceoverStatus: ProductionStatus;
  editingStatus: ProductionStatus;
  scriptChapterId?: ID | null;
  // Recommendation matrix fields
  bestFor: string;
  notGoodFor: string;
  priceValueOpinion: string;
  qualityOpinion: string;
  materialConcerns: string;
  secondhandNotes: string;
  stylingVersatility: string;
  recommendFullPrice: Recommendation;
  recommendSecondhand: Recommendation;
  personalRating: number; // 1-10
  viewerTakeaway: string;
}

export interface ScriptChapter {
  id: ID;
  order: number;
  title: string;
  purpose: string;
  scriptDraft: string;
  talkingHeadNotes: string;
  voiceoverNotes: string;
  visualNotes: string;
  bRollNeeded: string;
  referenceClipsNeeded: string;
  estimatedRuntimeSeconds: number;
  status: ProductionStatus;
}

export interface HookOption {
  id: ID;
  text: string;
  selected: boolean;
}

export type SourceType =
  | "official brand page"
  | "museum page"
  | "article"
  | "runway archive"
  | "youtube video"
  | "interview"
  | "book"
  | "anime/manga reference"
  | "image"
  | "clip";

export interface ResearchSource {
  id: ID;
  title: string;
  type: SourceType;
  url: string;
  author: string;
  dateAccessed: string;
  relatedPieceIds: ID[];
  relatedChapterIds: ID[];
  notes: string;
  keyFacts: string;
  quote: string;
  reliabilityRating: number; // 1-5
  citationNeeded: boolean;
  needsVerification: boolean;
  permissionsNotes: string;
}

export type ReferenceType =
  | "runway clip"
  | "editorial photo"
  | "music video"
  | "anime clip"
  | "manga panel"
  | "interview"
  | "website image"
  | "other";

export type RiskLevel = "low" | "medium" | "high";

export type ReferenceStatus =
  | "considering"
  | "saved externally"
  | "used in edit"
  | "replaced"
  | "removed";

export interface ReferenceClip {
  id: ID;
  title: string;
  sourceUrl: string;
  ownerPlatform: string;
  type: ReferenceType;
  intendedSection: string;
  appearsForSeconds: number;
  purposeOfUse: string;
  myCommentary: string;
  riskLevel: RiskLevel;
  alternative: string;
  status: ReferenceStatus;
}

export type FilmingPriority = "low" | "medium" | "high";

export interface FilmingTask {
  id: ID;
  name: string;
  category: string;
  relatedPieceId?: ID | null;
  relatedChapterId?: ID | null;
  priority: FilmingPriority;
  estimatedMinutes: number;
  location: string;
  status: SimpleStatus;
  notes: string;
}

export type EditingStatus =
  | "not started"
  | "rough cut"
  | "fine cut"
  | "polish"
  | "done";

export interface TimelineSegment {
  id: ID;
  order: number;
  segmentName: string;
  estimatedStart: number; // seconds
  estimatedEnd: number; // seconds
  footageNeeded: string;
  voiceoverNeeded: string;
  referenceClipsNeeded: string;
  textOverlays: string;
  musicMood: string;
  editingStatus: EditingStatus;
  notes: string;
}

export interface WishlistItem {
  id: ID;
  name: string;
  category: PieceCategory;
  whyIWantIt: string;
  retailOrSecondhand: "retail" | "secondhand" | "either";
  targetPrice: number | null;
  researchNotes: string;
  designReason: string;
  priority: FilmingPriority;
  avoidImpulse: boolean;
  fitsWardrobe: string;
  status: "wishlist" | "saved" | "purchased" | "abandoned";
}

export type TaskCategory =
  | "script"
  | "research"
  | "filming"
  | "voiceover"
  | "editing"
  | "thumbnail"
  | "upload"
  | "social promo";

export interface ProjectTask {
  id: ID;
  title: string;
  category: TaskCategory;
  priority: FilmingPriority;
  dueDate: string; // ISO date string
  estimatedMinutes: number;
  status: SimpleStatus;
  relatedPieceId?: ID | null;
  relatedChapterId?: ID | null;
  notes: string;
}

export interface ProjectMeta {
  videoTitleIdeas: string[];
  selectedTitle: string;
  coldOpenIdea: string;
  nextActions: string[];
}
