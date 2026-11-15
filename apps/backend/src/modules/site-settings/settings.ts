import type {
  AiGenerationSetting,
  AiValidatorSetting,
  AnalysisRuntimeSetting,
  AnalysisScoringPolicySetting,
  AuthorStyleSetting,
  FriendLink,
  GradingModelAdminConfig,
  SiteSettingKey,
  SiteSettingMeta,
  SiteSettingValueMap,
  VectorSearchSetting,
} from "@ink-battles/shared/types/common";
import type { Document } from "mongodb";
import { getConfig, getSystemModelCredential } from "../../config";

export interface SiteSettingDocument extends Document {
  key: SiteSettingKey;
  category: SiteSettingMeta["category"];
  value: SiteSettingValueMap[SiteSettingKey];
  updatedAt: Date;
  updatedByUid: number;
  updatedByLabel: string;
}

export interface SiteSettingChangeDocument extends Document {
  key: SiteSettingKey;
  adminUid: number;
  adminLabel: string;
  before: SiteSettingValueMap[SiteSettingKey] | null;
  after: SiteSettingValueMap[SiteSettingKey];
  ipHash?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}

export type EffectiveGradingModelConfig = ReturnType<typeof getConfig>["grading_models"][number];

const VALIDATOR_MODEL_KEYS = [
  "validator_gemini",
  "validator_gemini_lite",
  "validator_deepseek_search",
  "validator_nosearch",
] as const;

const DEFAULT_VALIDATOR_LABELS: Record<typeof VALIDATOR_MODEL_KEYS[number], string> = {
  validator_gemini: "Gemini 搜索校验",
  validator_gemini_lite: "Gemini Lite 搜索校验",
  validator_deepseek_search: "DeepSeek 搜索校验",
  validator_nosearch: "无搜索文本校验",
};

export const SETTING_DEFINITIONS: Array<Pick<SiteSettingMeta, "key" | "label" | "description" | "category">> = [
  {
    key: "site.notice",
    label: "首页公告",
    description: "首页顶部公告栏内容，适合临时通知、活动提醒和维护公告。",
    category: "content",
  },
  {
    key: "site.friends",
    label: "友情链接",
    description: "友情链接列表，属于内容型配置，适合由后台可视化维护。",
    category: "content",
  },
  {
    key: "registration.policy",
    label: "注册策略",
    description: "是否要求邀请码等注册开关，修改后立即影响注册流程。",
    category: "registration",
  },
  {
    key: "content.uploadLimits",
    label: "上传与输入限制",
    description: "游客及普通用户的单次字数限制，前后端共同执行；有消费记录的账号仍受分析全站硬上限约束。",
    category: "limits",
  },
  {
    key: "analysis.runtime",
    label: "文章分析运行参数",
    description: "分析提交、队列、输出、游客结果保留和流式处理限制。",
    category: "limits",
  },
  {
    key: "analysis.scoringPolicy",
    label: "评分计算策略",
    description: "最终分数计算中的补偿阈值和权重策略。",
    category: "limits",
  },
  {
    key: "ai.generation",
    label: "AI 生成参数",
    description: "模型生成温度、seed 和 JSON mode 等不含凭证的调用策略。",
    category: "limits",
  },
  {
    key: "ai.validator",
    label: "文本审核模型",
    description: "控制分析前是否调用 validator 模型进行文本有效性校验；模型凭证仍来自 config.toml。",
    category: "content",
  },
  {
    key: "ai.gradingModels",
    label: "评分模型运营信息",
    description: "模型展示名、启用状态、会员标记和公开说明；密钥与地址仍来自启动配置。",
    category: "content",
  },
  {
    key: "ai.vectorSearch",
    label: "向量检索配置",
    description: "优秀文句语义检索的嵌入模型、索引开关和相似度排序权重；模型凭证仍来自 config.toml。",
    category: "content",
  },
  {
    key: "ai.authorStyle",
    label: "作者风格匹配",
    description: "控制分析结果中作者风格库相似度匹配的启用状态、阈值和候选数量。",
    category: "content",
  },
  {
    key: "content.honoraryWriters",
    label: "荣誉作家管理",
    description: "授予指定用户亮点句子审核、通过和驳回权限，不包含站点配置等系统级管理能力。",
    category: "content",
  },
];

const numericValue = (input: unknown, fallback: number) => {
  const nextValue = Number(input);
  return Number.isInteger(nextValue) && nextValue > 0 ? nextValue : fallback;
};

/**
 * 从启动配置构造 validator 模型运营配置，文案和开关默认来自 config.toml。
 */
function getConfigValidatorModels(): AiValidatorSetting["models"] {
  return VALIDATOR_MODEL_KEYS.map((key) => {
    const credential = getSystemModelCredential(key);
    const defaultLabel = DEFAULT_VALIDATOR_LABELS[key];
    const modelName = credential?.model ?? key;
    return {
      id: key,
      name: credential?.name ?? defaultLabel,
      model: modelName,
      enabled: credential?.enabled !== false,
    };
  });
}

/**
 * 合并 config.toml 中的 validator 文案/凭证声明和数据库运营开关。
 */
export function mergeValidatorSetting(setting: AiValidatorSetting): AiValidatorSetting {
  const dynamicModels = new Map((setting.models ?? []).flatMap(model => [[model.id, model], [model.model, model]]));
  return {
    models: getConfigValidatorModels().map((baseModel) => {
      const dynamicModel = dynamicModels.get(baseModel.id) ?? dynamicModels.get(baseModel.model);
      return {
        ...baseModel,
        enabled: dynamicModel?.enabled ?? baseModel.enabled,
        name: baseModel.name,
      };
    }),
  };
}

/**
 * 返回 config.toml 中可作为数据库站点配置初始值的安全默认值。
 */
export function getDefaultSettingValue<Key extends SiteSettingKey>(key: Key): SiteSettingValueMap[Key] {
  const config = getConfig();
  const embeddingModel = config.system_models.embedding;
  const rerankModel = config.system_models.rerank;
  const defaults: SiteSettingValueMap = {
    "site.notice": config.app.notice,
    "site.friends": config.friends ?? [],
    "registration.policy": config.registration,
    "content.uploadLimits": {
      guestPerRequestChars: 60000,
      loggedPerRequestChars: 60000,
      guestDailyChars: 100000,
    },
    "analysis.runtime": {
      ...config.analysis,
      task_timeout_ms: 7 * 60 * 1000,
      stream_max_chunks: 20000,
      validation_max_text_chars: 200000,
      excellent_sentences_max_count: 2,
    },
    "analysis.scoringPolicy": {
      enable_low_score_compensation: true,
      compensation_score_floor: 3,
      compensation_min_count_above_3_5: 6,
      compensation_min_count_above_4_0: 3,
    },
    "ai.generation": {
      default_temperature: 0.3,
      gpt5_nano_temperature: 1,
      enable_seed: true,
      enable_json_mode_when_supported: true,
    },
    "ai.validator": {
      models: getConfigValidatorModels(),
    },
    "ai.gradingModels": config.grading_models.map(model => ({
      id: model.id ?? model.model,
      name: model.name,
      model: model.model,
      description: model.description,
      enabled: model.enabled,
      premium: model.premium === true,
      features: model.features ?? [],
      advantages: model.advantages,
      usageScenario: model.usageScenario,
      warning: model.warning,
      supports_json_mode: model.supports_json_mode,
    })),
    "ai.vectorSearch": {
      enabled: false,
      activeEmbeddingModelId: embeddingModel?.model ?? "",
      rerankEnabled: false,
      activeRerankModelId: rerankModel?.model ?? "",
      rerankCandidateLimit: 30,
      topK: 8,
      minSimilarity: 0.2,
      similarityWeight: 1,
      rerankWeight: 0.7,
      recommendationWeight: 0.08,
      honoraryWriterWeight: 0.18,
      metadataWeight: 0.12,
      models: embeddingModel ? [{
        id: embeddingModel.model,
        name: embeddingModel.model,
        model: embeddingModel.model,
        capabilities: ["text"],
        enabled: true,
      }] : [],
      rerankModels: rerankModel ? [{
        id: rerankModel.model,
        name: rerankModel.model,
        model: rerankModel.model,
        enabled: true,
      }] : [],
    },
    "ai.authorStyle": {
      enabled: false,
      similarityThreshold: 0.72,
      topK: 1,
    },
    "content.honoraryWriters": {
      uids: [],
    },
  };
  return defaults[key] as SiteSettingValueMap[Key];
}

/**
 * 校验并规整站点配置值，避免任意 JSON 污染公共配置结构。
 */
export function normalizeSettingValue<Key extends SiteSettingKey>(key: Key, value: unknown): SiteSettingValueMap[Key] {
  if (key === "site.notice") {
    const record = value as Partial<SiteSettingValueMap["site.notice"]>;
    return {
      enabled: record.enabled === true,
      content: String(record.content ?? "").slice(0, 500),
      link: String(record.link ?? "").slice(0, 500),
    } as SiteSettingValueMap[Key];
  }

  if (key === "site.friends") {
    const list = Array.isArray(value) ? value : [];
    return list.slice(0, 100).map((item) => {
      const record = item as Partial<FriendLink>;
      return {
        title: String(record.title ?? "").slice(0, 80),
        description: String(record.description ?? "").slice(0, 200),
        url: String(record.url ?? "").slice(0, 500),
      };
    }).filter(item => item.title && item.url) as SiteSettingValueMap[Key];
  }

  if (key === "registration.policy") {
    const record = value as Partial<SiteSettingValueMap["registration.policy"]>;
    return {
      invite_code_required: record.invite_code_required === true,
    } as SiteSettingValueMap[Key];
  }

  if (key === "content.uploadLimits") {
    const record = value as Partial<SiteSettingValueMap["content.uploadLimits"]>;
    return {
      guestPerRequestChars: numericValue(record.guestPerRequestChars, 60000),
      loggedPerRequestChars: numericValue(record.loggedPerRequestChars, 60000),
      guestDailyChars: numericValue(record.guestDailyChars, 100000),
    } as SiteSettingValueMap[Key];
  }

  if (key === "analysis.runtime") {
    const fallback = getDefaultSettingValue("analysis.runtime");
    const record = value as Partial<AnalysisRuntimeSetting>;
    return {
      max_article_chars: numericValue(record.max_article_chars, fallback.max_article_chars),
      max_output_chars: numericValue(record.max_output_chars, fallback.max_output_chars),
      max_concurrent_tasks: numericValue(record.max_concurrent_tasks, fallback.max_concurrent_tasks),
      max_queued_tasks: numericValue(record.max_queued_tasks, fallback.max_queued_tasks),
      max_sponsor_queued_tasks: numericValue(record.max_sponsor_queued_tasks, fallback.max_sponsor_queued_tasks),
      max_active_tasks_per_user: numericValue(record.max_active_tasks_per_user, fallback.max_active_tasks_per_user),
      max_mode_chars: numericValue(record.max_mode_chars, fallback.max_mode_chars),
      max_fingerprint_chars: numericValue(record.max_fingerprint_chars, fallback.max_fingerprint_chars),
      guest_result_ttl_minutes: numericValue(record.guest_result_ttl_minutes, fallback.guest_result_ttl_minutes),
      task_timeout_ms: numericValue(record.task_timeout_ms, fallback.task_timeout_ms),
      stream_max_chunks: numericValue(record.stream_max_chunks, fallback.stream_max_chunks),
      validation_max_text_chars: numericValue(record.validation_max_text_chars, fallback.validation_max_text_chars),
      excellent_sentences_max_count: numericValue(record.excellent_sentences_max_count, fallback.excellent_sentences_max_count),
    } as SiteSettingValueMap[Key];
  }

  if (key === "analysis.scoringPolicy") {
    const fallback = getDefaultSettingValue("analysis.scoringPolicy");
    const record = value as Partial<AnalysisScoringPolicySetting>;
    return {
      enable_low_score_compensation: record.enable_low_score_compensation !== false,
      compensation_score_floor: Number(record.compensation_score_floor) || fallback.compensation_score_floor,
      compensation_min_count_above_3_5: numericValue(record.compensation_min_count_above_3_5, fallback.compensation_min_count_above_3_5),
      compensation_min_count_above_4_0: numericValue(record.compensation_min_count_above_4_0, fallback.compensation_min_count_above_4_0),
    } as SiteSettingValueMap[Key];
  }

  if (key === "ai.generation") {
    const fallback = getDefaultSettingValue("ai.generation");
    const record = value as Partial<AiGenerationSetting>;
    return {
      default_temperature: Number.isFinite(Number(record.default_temperature)) ? Number(record.default_temperature) : fallback.default_temperature,
      gpt5_nano_temperature: Number.isFinite(Number(record.gpt5_nano_temperature)) ? Number(record.gpt5_nano_temperature) : fallback.gpt5_nano_temperature,
      enable_seed: record.enable_seed !== false,
      enable_json_mode_when_supported: record.enable_json_mode_when_supported !== false,
    } as SiteSettingValueMap[Key];
  }

  if (key === "ai.validator") {
    const fallback = getDefaultSettingValue("ai.validator");
    const record = value as Partial<AiValidatorSetting> & { enabled?: boolean };
    const rawModels = Array.isArray(record.models)
      ? record.models
      : fallback.models.map(model => ({ ...model, enabled: record.enabled !== false && model.enabled }));
    return mergeValidatorSetting({
      models: rawModels.map((item) => {
        const model = item as Partial<AiValidatorSetting["models"][number]>;
        return {
          id: String(model.id ?? model.model ?? "").slice(0, 128),
          name: String(model.name ?? model.model ?? "").slice(0, 80),
          model: String(model.model ?? model.id ?? "").slice(0, 128),
          enabled: model.enabled !== false,
        };
      }).filter(model => model.id && model.model),
    }) as SiteSettingValueMap[Key];
  }

  if (key === "content.honoraryWriters") {
    const record = value as Partial<SiteSettingValueMap["content.honoraryWriters"]>;
    const uids = Array.isArray(record.uids) ? record.uids : [];
    return {
      uids: Array.from(new Set(uids.map(uid => Number(uid)).filter(uid => Number.isInteger(uid) && uid > 0))).slice(0, 200),
    } as SiteSettingValueMap[Key];
  }

  if (key === "ai.vectorSearch") {
    const fallback = getDefaultSettingValue("ai.vectorSearch");
    const record = value as Partial<VectorSearchSetting> & {
      activeTextModelId?: string;
      activeImageModelId?: string;
    };
    const modelList = Array.isArray(record.models) ? record.models : fallback.models;
    const activeEmbeddingModelId = record.activeEmbeddingModelId
      ?? record.activeTextModelId
      ?? record.activeImageModelId
      ?? fallback.activeEmbeddingModelId;
    return {
      enabled: record.enabled === true,
      activeEmbeddingModelId: String(activeEmbeddingModelId).slice(0, 128),
      rerankEnabled: record.rerankEnabled === true,
      activeRerankModelId: String(record.activeRerankModelId ?? fallback.activeRerankModelId).slice(0, 128),
      rerankCandidateLimit: numericValue(record.rerankCandidateLimit, fallback.rerankCandidateLimit),
      topK: numericValue(record.topK, fallback.topK),
      minSimilarity: Number.isFinite(Number(record.minSimilarity)) ? Math.max(0, Math.min(1, Number(record.minSimilarity))) : fallback.minSimilarity,
      similarityWeight: Number.isFinite(Number(record.similarityWeight)) ? Number(record.similarityWeight) : fallback.similarityWeight,
      rerankWeight: Number.isFinite(Number(record.rerankWeight)) ? Number(record.rerankWeight) : fallback.rerankWeight,
      recommendationWeight: Number.isFinite(Number(record.recommendationWeight)) ? Number(record.recommendationWeight) : fallback.recommendationWeight,
      honoraryWriterWeight: Number.isFinite(Number(record.honoraryWriterWeight)) ? Number(record.honoraryWriterWeight) : fallback.honoraryWriterWeight,
      metadataWeight: Number.isFinite(Number(record.metadataWeight)) ? Number(record.metadataWeight) : fallback.metadataWeight,
      models: modelList.map((item) => {
        const model = item as Partial<VectorSearchSetting["models"][number]>;
        const capabilities = Array.isArray(model.capabilities) ? model.capabilities.filter(capability => capability === "text" || capability === "image") : [];
        return {
          id: String(model.id ?? model.model ?? "").slice(0, 128),
          name: String(model.name ?? model.model ?? "").slice(0, 80),
          model: String(model.model ?? model.id ?? "").slice(0, 128),
          provider: model.provider ? String(model.provider).slice(0, 80) : undefined,
          dimensions: Number.isInteger(Number(model.dimensions)) && Number(model.dimensions) > 0 ? Number(model.dimensions) : undefined,
          capabilities: capabilities.length ? capabilities : ["text"],
          enabled: model.enabled !== false,
          description: model.description ? String(model.description).slice(0, 500) : undefined,
        };
      }).filter(model => model.id && model.model),
      rerankModels: (Array.isArray(record.rerankModels) ? record.rerankModels : fallback.rerankModels).map((item) => {
        const model = item as Partial<VectorSearchSetting["rerankModels"][number]>;
        return {
          id: String(model.id ?? model.model ?? "").slice(0, 128),
          name: String(model.name ?? model.model ?? "").slice(0, 80),
          model: String(model.model ?? model.id ?? "").slice(0, 128),
          provider: model.provider ? String(model.provider).slice(0, 80) : undefined,
          enabled: model.enabled !== false,
          description: model.description ? String(model.description).slice(0, 500) : undefined,
        };
      }).filter(model => model.id && model.model),
    } as SiteSettingValueMap[Key];
  }

  if (key === "ai.authorStyle") {
    const fallback = getDefaultSettingValue("ai.authorStyle");
    const record = value as Partial<AuthorStyleSetting>;
    return {
      enabled: record.enabled === true,
      similarityThreshold: Number.isFinite(Number(record.similarityThreshold)) ? Math.max(0, Math.min(1, Number(record.similarityThreshold))) : fallback.similarityThreshold,
      topK: Math.min(Math.max(numericValue(record.topK, fallback.topK), 1), 3),
    } as SiteSettingValueMap[Key];
  }

  const list = Array.isArray(value) ? value : [];
  return list.map((item) => {
    const record = item as Partial<GradingModelAdminConfig>;
    return {
      id: String(record.id ?? record.model ?? "").slice(0, 128),
      name: String(record.name ?? record.model ?? "").slice(0, 80),
      model: String(record.model ?? record.id ?? "").slice(0, 128),
      description: String(record.description ?? "").slice(0, 500),
      enabled: record.enabled !== false,
      premium: record.premium === true,
      features: Array.isArray(record.features) ? record.features.map(feature => String(feature).slice(0, 80)).slice(0, 20) : [],
      advantages: Array.isArray(record.advantages) ? record.advantages.map(advantage => String(advantage).slice(0, 200)).slice(0, 20) : undefined,
      usageScenario: record.usageScenario ? String(record.usageScenario).slice(0, 500) : undefined,
      warning: record.warning ? String(record.warning).slice(0, 500) : undefined,
      supports_json_mode: record.supports_json_mode,
    };
  }).filter(item => item.id && item.model) as SiteSettingValueMap[Key];
}
