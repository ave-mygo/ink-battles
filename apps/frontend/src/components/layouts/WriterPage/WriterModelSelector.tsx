"use client";

import type { GradingModelConfig } from "@ink-battles/shared/types/common/config";
import type { PublicValidatorModelConfig, PublicValidatorModelId } from "@ink-battles/shared/types/common/public-config";
import { calculateAnalysisCalls } from "@ink-battles/shared/constants/billing";
import { AlertTriangle, Brain, Clock, Crown, Globe, Lightbulb, Settings, Sparkles, Target, Zap } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface WriterModelSelectorProps {
  availableModels: GradingModelConfig[];
  selectedModelId: string;
  onModelChange: (modelId: string) => void;
  articleLength: number;
  disabled?: boolean;
  searchModel?: "none" | "gemini" | "gemini-lite" | "ds-search";
  onSearchModelChange?: (model: "none" | "gemini" | "gemini-lite" | "ds-search") => void;
  validatorModels: PublicValidatorModelConfig[];
  isAuthenticated: boolean;
}

// 特性图标映射
const featureIcons: Record<string, React.ReactNode> = {
  更准确的评分: <Target className="mr-1 h-3 w-3" />,
  深度文本理解: <Brain className="mr-1 h-3 w-3" />,
  多维度分析: <Sparkles className="mr-1 h-3 w-3" />,
  快速响应: <Clock className="mr-1 h-3 w-3" />,
  基础评分: <Target className="mr-1 h-3 w-3" />,
  适合日常使用: <Zap className="mr-1 h-3 w-3" />,
};

export default function WriterModelSelector({
  availableModels,
  selectedModelId,
  onModelChange,
  articleLength,
  disabled = false,
  searchModel = "none",
  onSearchModelChange,
  validatorModels,
  isAuthenticated,
}: WriterModelSelectorProps) {
  const selectedModel = availableModels.find(model => model.id === selectedModelId);
  const requiredCalls = calculateAnalysisCalls(articleLength);
  const displayedValidatorModels = validatorModels.length > 0
    ? validatorModels
    : [{ id: "none", name: "关闭搜索", enabled: true } satisfies PublicValidatorModelConfig];
  const canUseSearch = displayedValidatorModels.some(model => model.id !== "none");

  return (
    <Card className="border-0 bg-white/80 flex flex-col h-full shadow-lg backdrop-blur-sm dark:bg-slate-900/40">
      <CardHeader className="pb-4">
        <CardTitle className="flex gap-2 items-center">
          <Brain className="text-blue-600 h-5 w-5 dark:text-blue-300" />
          AI评分模型
        </CardTitle>
        <CardDescription className="dark:text-slate-300">
          选择适合的AI模型进行文章分析评分
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        {/* 竖直布局：上方选择器 + 下方详细信息 */}
        <div className="flex flex-1 flex-col space-y-4">
          {/* 上方：模型选择器 */}
          <div className="space-y-2">
            <label htmlFor="model-select" className="text-sm text-slate-700 font-medium dark:text-slate-300">
              选择模型
            </label>
            <Select
              value={selectedModelId}
              onValueChange={onModelChange}
              disabled={disabled}
            >
              <SelectTrigger className="w-full focus:border-blue-500 focus:ring-blue-500/20 dark:focus:border-blue-400">
                <SelectValue placeholder="请选择评分模型" />
              </SelectTrigger>
              <SelectContent>
                {availableModels.map(model => (
                  <SelectItem key={model.id} value={model.id}>
                    <div className="flex gap-2 w-full items-center">
                      <div className="flex flex-1 gap-2 items-center">
                        {model.premium && <Crown className="text-yellow-600 h-3 w-3" />}
                        <span className="font-medium">{model.name}</span>
                        {model.premium && (
                          <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-300">
                            高级
                          </Badge>
                        )}
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <p aria-live="polite" aria-atomic="true" className="font-medium">
              {selectedModel?.premium
                ? `本次分析将消耗 ${requiredCalls} 次会员调用额度`
                : "免费模型不扣除会员调用额度"}
            </p>
            <details>
              <summary className="cursor-pointer text-xs text-muted-foreground">
                查看字数计费规则
              </summary>
              <ul className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
                <li>1—10,000 字：1 次</li>
                <li>10,001—30,000 字：2 次</li>
                <li>30,001—60,000 字：4 次</li>
                <li>超过 60,000 字：6 次起，每完整增加 20,000 字加 1 次；80,000 字为 7 次。</li>
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                仅会员模型按此规则扣费，优先使用赠送次数，不足部分使用付费次数；免费模型额度规则不变。
              </p>
            </details>
          </div>

          <div className="dark:to-background p-4 border border-indigo-100/50 rounded-xl shadow-xs relative overflow-hidden from-indigo-50/50 to-white/50 bg-linear-to-b dark:border-indigo-950/50 dark:from-indigo-950/20">
            <div className="flex gap-3">
              <div className="text-indigo-600 rounded-full bg-indigo-100/50 flex shrink-0 h-7 w-7 ring-1 ring-indigo-200/50 shadow-xs items-center justify-center dark:text-indigo-400 dark:bg-indigo-900/30 dark:ring-indigo-800/30">
                <Lightbulb className="h-4 w-4" />
              </div>
              <div className="text-xs text-slate-600 leading-relaxed space-y-1.5 dark:text-slate-400">
                <p>
                  <span className="text-slate-800 font-medium dark:text-slate-200">免责声明：</span>
                  免费模型测评分数不代表网站评估水准及结论，仅供参考。
                </p>
                <p>
                  <span className="text-slate-800 font-medium dark:text-slate-200">服务波动：</span>
                  受大模型厂商限制，偶发连接超时或回答失败属常规现象，遇异常可重试，也可以前往
                  <Link href="/status" className="text-indigo-700 font-medium underline underline-offset-2 cursor-pointer dark:text-indigo-300">
                    状态页
                  </Link>
                  查看模型稳定性。
                </p>
              </div>
            </div>
          </div>

          {/* 下方：选中模型的详细信息 - 简化版本 */}
          <div className="flex flex-1 flex-col">
            {
              selectedModel
                ? (
                    <div className="p-4 border border-blue-200/50 rounded-lg flex flex-1 flex-col from-blue-50/60 to-indigo-50/60 bg-linear-to-r dark:border-blue-800/50 dark:from-blue-950/30 dark:to-indigo-950/30">
                      <div className="mb-3 flex gap-3 items-start">
                        <div className={`p-2 rounded-lg ${selectedModel.premium
                          ? "bg-linear-to-r from-yellow-100 to-orange-100 text-yellow-700 dark:from-yellow-900/30 dark:to-orange-900/30 dark:text-yellow-300"
                          : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                        }`}
                        >
                          {selectedModel.premium ? <Crown className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="mb-1 flex gap-2 items-center">
                            <h3 className="text-slate-900 font-semibold dark:text-slate-100">
                              {selectedModel.name}
                            </h3>
                            {selectedModel.premium && (
                              <Badge className="text-xs text-white from-yellow-500 to-orange-500 bg-linear-to-r">
                                高级模型
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-300">
                            {selectedModel.description}
                          </p>
                        </div>
                      </div>

                      {/* 特性标签 */}
                      <div className="mb-3">
                        <div className="flex flex-wrap gap-1.5">
                          {selectedModel.features.map((feature, index) => (
                            <Badge
                              key={feature}
                              variant="outline"
                              className={`text-xs ${selectedModel.premium
                                ? index === 0
                                  ? "text-green-600 border-green-300 dark:text-green-400 dark:border-green-800"
                                  : index === 1
                                    ? "text-blue-600 border-blue-300 dark:text-blue-400 dark:border-blue-800"
                                    : "text-purple-600 border-purple-300 dark:text-purple-400 dark:border-purple-800"
                                : index === 0
                                  ? "text-green-600 border-green-300 dark:text-green-400 dark:border-green-800"
                                  : index === 1
                                    ? "text-blue-600 border-blue-300 dark:text-blue-400 dark:border-blue-800"
                                    : "text-slate-600 border-slate-300 dark:text-slate-400 dark:border-slate-600"
                              }`}
                            >
                              {featureIcons[feature]}
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {selectedModel.usageScenario}
                        </div>
                      </div>

                      {/* 隐私警告 - 独立显示区域 */}
                      {selectedModel.warning && (
                        <div className="mt-3 p-3 border-2 border-orange-400 rounded-lg bg-orange-50 shadow-sm dark:border-orange-600 dark:bg-orange-950/50">
                          <div className="flex gap-2 items-start">
                            <AlertTriangle className="text-orange-600 mt-0.5 shrink-0 h-4 w-4 dark:text-orange-400" />
                            <p className="text-sm text-orange-800 leading-relaxed font-medium dark:text-orange-200">
                              {selectedModel.warning}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                : (
                    <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/50 flex flex-1 items-center justify-center dark:border-slate-700 dark:bg-slate-800/30">
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        请选择一个AI模型来查看详细信息
                      </p>
                    </div>
                  )
            }
          </div>
        </div>

        {/* 附加选项与说明 */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-3 dark:border-slate-800">
          {/* 搜索校验选择 */}
          <div className="p-3 border border-slate-200 rounded-lg bg-white shadow-xs space-y-2 dark:border-slate-700/80 dark:bg-slate-800/40">
            <div className="flex flex-col gap-1">
              <div className="text-sm text-slate-700 font-medium flex gap-1.5 items-center dark:text-slate-200">
                <Globe className="text-blue-500 h-4 w-4 dark:text-blue-400" />
                <span>联网搜索/校验模型</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {!isAuthenticated
                  ? "联网搜索需登录后使用，关闭搜索也可正常评测。"
                  : canUseSearch
                    ? "开启后可参考网络资料，辅助内容校验。"
                    : "当前账户暂未开放联网搜索，关闭搜索也可正常评测。"}
              </div>
              {canUseSearch && (
                <div className="text-xs text-muted-foreground">
                  若校验失败，可尝试切换搜索模型。
                </div>
              )}
            </div>
            <Select
              value={searchModel}
              onValueChange={(value: PublicValidatorModelId) => onSearchModelChange?.(value)}
              disabled={disabled}
            >
              <SelectTrigger className="bg-slate-50/50 w-full">
                <SelectValue placeholder="选择搜索模型" />
              </SelectTrigger>
              <SelectContent>
                {displayedValidatorModels.map(model => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="text-xs text-slate-400 flex gap-1.5 items-center justify-center dark:text-slate-500/80">
            <Settings className="h-3 w-3" />
            <span>所有模型均支持多种评分模式和维度分析</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
